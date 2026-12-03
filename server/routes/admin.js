import express from 'express';
import { jsonStore } from '../utils/jsonStore.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/admin/metrics - Honest statistics computed strictly from database records
router.get('/metrics', verifyToken, requireAdmin, (req, res) => {
  try {
    const all = jsonStore.getScholarships({ includeTemplates: true });
    const scholarshipsOnly = all.filter(s => !s.isTemplate);

    let verifiedCount = 0;
    let historicalCount = 0;
    let loanCount = 0;
    let openCount = 0;
    let closedCount = 0;
    let notAnnouncedCount = 0;
    let unverifiedCycleCount = 0;

    const categoryCounts = {};

    scholarshipsOnly.forEach(s => {
      if (s.isCurrentCycleVerified) verifiedCount++;
      if (s.isHistorical) historicalCount++;
      if (s.awardType === 'qard_e_hasna_loan') loanCount++;

      const status = (s.currentStatus || '').toLowerCase();
      if (status.includes('open') || status.includes('active') || status.includes('annual') || status.includes('round the year')) openCount++;
      else if (status.includes('closed') || status.includes('passed')) closedCount++;
      else if (status.includes('not announced') || status.includes('upcoming')) notAnnouncedCount++;
      else unverifiedCycleCount++;

      const cat = s.category || 'Other';
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    const submissions = jsonStore.getSubmissions();
    const pendingSubmissions = submissions.filter(s => s.status === 'pending').length;

    res.json({
      success: true,
      metrics: {
        totalScholarships: scholarshipsOnly.length,
        totalTemplates: all.length - scholarshipsOnly.length,
        verifiedCount,
        historicalCount,
        loanCount,
        statusBreakdown: {
          open: openCount,
          closed: closedCount,
          notAnnounced: notAnnouncedCount,
          unverifiedCycle: unverifiedCycleCount
        },
        categoryCounts,
        pendingSubmissions
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to compute admin metrics: ' + err.message });
  }
});

// GET /api/admin/audit - Audit scholarships with missing fields or unverified statuses
router.get('/audit', verifyToken, requireAdmin, (req, res) => {
  try {
    const all = jsonStore.getScholarships({ includeTemplates: false });
    const auditIssues = [];

    all.forEach(s => {
      const issues = [];
      if (!s.isCurrentCycleVerified) {
        issues.push('Current application cycle not officially verified');
      }
      if (s.currentStatus === 'Deadline passed' || s.isHistorical) {
        issues.push('Historical record; current session deadline needs confirmation');
      }
      if (!s.awardBenefit || s.awardBenefit.toLowerCase().includes('not specified') || s.awardBenefit.toLowerCase().includes('unreadable')) {
        issues.push('Award amount is unspecified or unreadable in source notice');
      }
      if (!s.officialUrl && !s.applicationMethod?.includes('http')) {
        issues.push('No direct official portal URL recorded');
      }
      if (s.awardType === 'qard_e_hasna_loan') {
        issues.push('Qard-e-Hasna loan: verify repayment terms and MSUS office criteria');
      }

      if (issues.length > 0) {
        auditIssues.push({
          id: s.id,
          name: s.name,
          category: s.category,
          currentStatus: s.currentStatus,
          issues
        });
      }
    });

    res.json({
      success: true,
      totalIssuesCount: auditIssues.length,
      auditIssues
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to run audit: ' + err.message });
  }
});

// GET /api/admin/submissions - List student submissions (Admin only)
router.get('/submissions', verifyToken, requireAdmin, (req, res) => {
  try {
    const subs = jsonStore.getSubmissions();
    res.json({ success: true, count: subs.length, submissions: subs });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch submissions: ' + err.message });
  }
});

// POST /api/admin/submissions - Student submits a new opportunity for review
router.post('/submissions', (req, res) => {
  try {
    const { name, provider, category, officialUrl, description, submittedByEmail } = req.body;
    if (!name || !provider) {
      return res.status(400).json({ error: 'Opportunity name and provider are required.' });
    }

    const sub = jsonStore.addSubmission({
      name,
      provider,
      category: category || 'Student Submission',
      officialUrl: officialUrl || '',
      description: description || '',
      submittedByEmail: submittedByEmail || 'Anonymous'
    });

    res.status(201).json({ success: true, message: 'Opportunity submitted for review.', submission: sub });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit opportunity: ' + err.message });
  }
});

// PUT /api/admin/submissions/:id - Approve or reject submission (Admin only)
router.put('/submissions/:id', verifyToken, requireAdmin, (req, res) => {
  try {
    const { status, notes, createScholarship } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'Status must be "approved" or "rejected".' });
    }

    const updated = jsonStore.updateSubmissionStatus(req.params.id, status, notes);
    if (!updated) {
      return res.status(404).json({ error: 'Submission not found.' });
    }

    // If approved and createScholarship requested, add it to scholarships
    if (status === 'approved' && createScholarship) {
      const schId = updated.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      jsonStore.saveScholarship({
        id: schId,
        name: updated.name,
        provider: updated.provider,
        category: updated.category,
        awardType: 'scholarship_grant',
        institutionEligibility: 'Open / Specified',
        studyLevel: 'Undergraduate / Postgraduate',
        currentStatus: 'Current cycle not verified',
        officialUrl: updated.officialUrl,
        evidenceType: 'Community Student Submission',
        isCurrentCycleVerified: false,
        isHistorical: false,
        dataQualityNextAction: 'Submitted by student. Requires official portal verification.'
      });
    }

    res.json({ success: true, submission: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to process submission: ' + err.message });
  }
});

export default router;
