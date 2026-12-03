import express from 'express';
import { jsonStore } from '../utils/jsonStore.js';
import { verifyToken, requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// GET /api/scholarships - Directory with filters & search
router.get('/', (req, res) => {
  try {
    const { category, awardType, status, search, institution, state, includeTemplates } = req.query;
    const items = jsonStore.getScholarships({
      category,
      awardType,
      status,
      search,
      institution,
      state,
      includeTemplates: includeTemplates === 'true'
    });
    res.json({ success: true, count: items.length, scholarships: items });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve scholarships: ' + err.message });
  }
});

// GET /api/scholarships/categories - Get distinct categories with real counts
router.get('/categories', (req, res) => {
  try {
    const all = jsonStore.getScholarships({ includeTemplates: false });
    const catMap = {};
    all.forEach(s => {
      const cat = s.category || 'Uncategorized';
      catMap[cat] = (catMap[cat] || 0) + 1;
    });

    const categories = Object.keys(catMap).map(name => ({
      name,
      count: catMap[name]
    }));

    res.json({ success: true, categories });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve categories: ' + err.message });
  }
});

// GET /api/scholarships/:id/portal-status - Real-time official portal & circular status
router.get('/:id/portal-status', (req, res) => {
  try {
    const item = jsonStore.getScholarshipById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Scholarship not found.' });
    }

    const id = item.id;
    let bulletin = {
      scholarshipId: id,
      name: item.name,
      submissionType: item.submissionType || 'online_portal',
      submissionModeLabel: item.submissionModeLabel || (item.officialUrl ? 'Online Portal' : 'Offline Submission'),
      cycleType: item.cycleType || 'Annual Recurring Scheme',
      timelineWindow: item.timelineWindow || item.deadlineInSource || 'Annual Cycle',
      officialUrl: item.officialUrl || null,
      lastVerified: item.lastVerifiedDate || '2026-10-25',
      portalOperational: Boolean(item.officialUrl),
      keyMilestones: item.keyMilestones || [],
      bulletinAlerts: []
    };

    if (id.startsWith('up-postmatric-')) {
      bulletin.portalName = 'Uttar Pradesh Scholarship & Fee Reimbursement Online System';
      bulletin.bulletinAlerts = [
        'Annual State Scheme: Time-table (Samasarni) is released each academic session on scholarship.up.gov.in.',
        'Online registration typically commences July / August, running through autumn/early winter.',
        'Mandatory DigiLocker KYC integration required for online Aadhaar authentication.',
        'Bank accounts must be actively linked with Aadhaar and mapped to NPCI server for DBT transfer.',
        'Hardcopy printout must be submitted to AMU DSW office / College within 3 to 7 days of online registration.'
      ];
    } else if (id.startsWith('nsp-') || id.startsWith('aicte-') || id === 'pmss-central-armed-police-forces' || id === 'ishan-uday-special-scholarship') {
      bulletin.portalName = 'National Scholarship Portal (NSP) - scholarships.gov.in';
      bulletin.bulletinAlerts = [
        'Central NSP Portal opens annually around August each session for fresh and renewal applicants.',
        '14-digit One-Time Registration (OTR) is strictly mandatory via NSP OTR App using Aadhaar FaceRD.',
        'Applications typically run through autumn/winter, followed by mandatory institutional and district verification stages.',
        'Only one central/state scholarship can be availed per student per academic session.'
      ];
    } else if (id.startsWith('msus-')) {
      bulletin.portalName = 'Muslim Social Uplift Society (MSUS) Physical Submission Desk';
      bulletin.bulletinAlerts = [
        'Notice: This scholarship does NOT have an online portal.',
        'Application forms must be collected and submitted physically at the MSUS Office, Sultan Jahan Coaching Centre, Shamshad Market, Aligarh.',
        'Annual physical submission window: 16 August to 16 September.',
        'All awards under this umbrella are interest-free Qard-e-Hasna loans repayable after employment.'
      ];
    } else if (id === 'aligarh-alumni-association-washington-dc' || id === 'prof-akhalaqur-rehman-kidwai-endowment-fund') {
      bulletin.portalName = 'AMU Alumni Affairs / US Alumni Scholarships Committee';
      bulletin.bulletinAlerts = [
        'Notice: No permanent web application portal exists.',
        'Applications are invited semester-wise via official university circulars and dedicated Google Form links.',
        'Forms are submitted or forwarded through the Alumni Affairs Committee Office, AMU Aligarh.'
      ];
    } else if (id === 'sitaram-jindal-foundation-scholarship') {
      bulletin.portalName = 'Sitaram Jindal Foundation Postal Application Desk';
      bulletin.bulletinAlerts = [
        'Notice: Continuous application cycle; open round the year without a strict cutoff date.',
        'Download official application form from sitaramjindalfoundation.org.',
        'Have it signed and sealed by College Principal / Registrar and dispatch via Speed Post to Bangalore Foundation Office.'
      ];
    } else if (id === 'amu-students-aid-fund-dsw' || id === 'dr-azhar-yaqoob-khan-memorial' || id === 'hamida-salim-scholarship-economics') {
      bulletin.portalName = 'AMU Internal University Welfare Desk';
      bulletin.bulletinAlerts = [
        'Notice: Handled through internal university office proformas (DSW / Economics Dept / School Principal).',
        'Physical application with required recommendations must be submitted in person.'
      ];
    } else {
      bulletin.portalName = item.provider;
      bulletin.bulletinAlerts = [
        `Official guidelines administered by ${item.provider}.`,
        `Application submission active during the ${item.timelineWindow || 'annual intake'} window.`
      ];
    }

    res.json({ success: true, bulletin });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch portal status: ' + err.message });
  }
});

// GET /api/scholarships/:id - Single scholarship detail
router.get('/:id', (req, res) => {
  try {
    const item = jsonStore.getScholarshipById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Scholarship not found.' });
    }
    res.json({ success: true, scholarship: item });
  } catch (err) {
    res.status(500).json({ error: 'Error fetching scholarship: ' + err.message });
  }
});

// POST /api/scholarships - Create new scholarship (Admin Only)
router.post('/', verifyToken, requireAdmin, (req, res) => {
  try {
    const data = req.body;
    if (!data.name || !data.provider) {
      return res.status(400).json({ error: 'Scholarship name and provider are required.' });
    }

    const id = data.id || data.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const newEntry = {
      ...data,
      id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const saved = jsonStore.saveScholarship(newEntry);
    res.status(201).json({ success: true, scholarship: saved });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create scholarship: ' + err.message });
  }
});

// PUT /api/scholarships/:id - Update scholarship (Admin Only)
router.put('/:id', verifyToken, requireAdmin, (req, res) => {
  try {
    const existing = jsonStore.getScholarshipById(req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Scholarship not found.' });
    }

    const updated = jsonStore.saveScholarship({
      ...existing,
      ...req.body,
      id: req.params.id
    });

    res.json({ success: true, scholarship: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update scholarship: ' + err.message });
  }
});

// DELETE /api/scholarships/:id - Archive or delete scholarship (Admin Only)
router.delete('/:id', verifyToken, requireAdmin, (req, res) => {
  try {
    const removed = jsonStore.deleteScholarship(req.params.id);
    if (!removed) {
      return res.status(404).json({ error: 'Scholarship not found.' });
    }
    res.json({ success: true, message: 'Scholarship archived successfully.', scholarship: removed });
  } catch (err) {
    res.status(500).json({ error: 'Failed to archive scholarship: ' + err.message });
  }
});

// POST /api/scholarships/:id/cycles - Add academic cycle (Admin Only)
router.post('/:id/cycles', verifyToken, requireAdmin, (req, res) => {
  try {
    const item = jsonStore.getScholarshipById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Scholarship not found.' });
    }

    const { cycleYear, status, deadline, officialUrl, notes } = req.body;
    if (!cycleYear || !status) {
      return res.status(400).json({ error: 'Cycle year and status are required.' });
    }

    if (!item.cycles) item.cycles = [];
    item.cycles.push({
      cycleYear,
      status,
      deadline: deadline || null,
      officialUrl: officialUrl || null,
      notes: notes || '',
      verifiedAt: new Date().toISOString()
    });

    // Update currentStatus if marked for latest
    if (req.body.setAsCurrent) {
      item.sourceCycle = cycleYear;
      item.currentStatus = status;
      item.deadlineInSource = deadline || item.deadlineInSource;
      item.isCurrentCycleVerified = true;
    }

    jsonStore.saveScholarship(item);
    res.status(201).json({ success: true, cycles: item.cycles, scholarship: item });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add application cycle: ' + err.message });
  }
});

// PUT /api/scholarships/:id/verify - Update verification details (Admin Only)
router.put('/:id/verify', verifyToken, requireAdmin, (req, res) => {
  try {
    const item = jsonStore.getScholarshipById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Scholarship not found.' });
    }

    const { isCurrentCycleVerified, currentStatus, lastVerifiedDate, officialUrl, notes } = req.body;
    if (isCurrentCycleVerified !== undefined) item.isCurrentCycleVerified = isCurrentCycleVerified;
    if (currentStatus) item.currentStatus = currentStatus;
    item.lastVerifiedDate = lastVerifiedDate || new Date().toISOString().split('T')[0];
    if (officialUrl !== undefined) item.officialUrl = officialUrl;
    if (notes) item.dataQualityNextAction = notes;

    jsonStore.saveScholarship(item);
    res.json({ success: true, scholarship: item });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update verification: ' + err.message });
  }
});

export default router;
