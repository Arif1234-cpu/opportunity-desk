import express from 'express';
import { jsonStore } from '../utils/jsonStore.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// GET /api/user/saved - Get saved scholarships with populated scholarship details
router.get('/saved', verifyToken, (req, res) => {
  try {
    const user = jsonStore.getUserById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const savedIds = user.savedScholarships || [];
    const populated = savedIds.map(id => jsonStore.getScholarshipById(id)).filter(Boolean);

    res.json({ success: true, savedIds, scholarships: populated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch saved scholarships: ' + err.message });
  }
});

// POST /api/user/saved/:id - Save a scholarship
router.post('/saved/:id', verifyToken, (req, res) => {
  try {
    const user = jsonStore.getUserById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    const sch = jsonStore.getScholarshipById(req.params.id);
    if (!sch) return res.status(404).json({ error: 'Scholarship not found.' });

    if (!user.savedScholarships) user.savedScholarships = [];
    if (!user.savedScholarships.includes(req.params.id)) {
      user.savedScholarships.push(req.params.id);
      jsonStore.saveUser(user);
    }

    res.json({ success: true, message: 'Scholarship saved.', savedScholarships: user.savedScholarships });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save scholarship: ' + err.message });
  }
});

// DELETE /api/user/saved/:id - Unsave a scholarship
router.delete('/saved/:id', verifyToken, (req, res) => {
  try {
    const user = jsonStore.getUserById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found.' });

    if (user.savedScholarships) {
      user.savedScholarships = user.savedScholarships.filter(id => id !== req.params.id);
      jsonStore.saveUser(user);
    }

    res.json({ success: true, message: 'Scholarship removed from saved list.', savedScholarships: user.savedScholarships });
  } catch (err) {
    res.status(500).json({ error: 'Failed to remove saved scholarship: ' + err.message });
  }
});

// GET /api/user/applications - List tracked applications
router.get('/applications', verifyToken, (req, res) => {
  try {
    const applications = jsonStore.getUserApplications(req.user.id);
    // Populate scholarship info if available
    const detailed = applications.map(app => {
      const sch = jsonStore.getScholarshipById(app.scholarshipId);
      return {
        ...app,
        scholarship: sch || null
      };
    });

    res.json({ success: true, count: detailed.length, applications: detailed });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch applications: ' + err.message });
  }
});

// POST /api/user/applications - Create a tracking item
router.post('/applications', verifyToken, (req, res) => {
  try {
    const { scholarshipId, scholarshipName, status, personalNotes, personalReminderDeadline } = req.body;
    if (!scholarshipId) {
      return res.status(400).json({ error: 'scholarshipId is required.' });
    }

    const VALID_STATUSES = ['Interested', 'Preparing documents', 'Applied', 'Selected', 'Not selected', 'Withdrawn'];
    const currentStatus = VALID_STATUSES.includes(status) ? status : 'Interested';

    const newApp = {
      id: 'app-' + Date.now(),
      scholarshipId,
      scholarshipName: scholarshipName || (jsonStore.getScholarshipById(scholarshipId)?.name || 'Scholarship'),
      status: currentStatus,
      personalNotes: personalNotes || '',
      personalReminderDeadline: personalReminderDeadline || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const updated = jsonStore.updateUserApplication(req.user.id, newApp);
    res.status(201).json({ success: true, application: newApp, applications: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create application tracker entry: ' + err.message });
  }
});

// PUT /api/user/applications/:id - Update tracking item
router.put('/applications/:id', verifyToken, (req, res) => {
  try {
    const { status, personalNotes, personalReminderDeadline } = req.body;
    const existingApps = jsonStore.getUserApplications(req.user.id);
    const existing = existingApps.find(a => a.id === req.params.id);

    if (!existing) {
      return res.status(404).json({ error: 'Application entry not found.' });
    }

    const updatedApp = {
      ...existing,
      status: status || existing.status,
      personalNotes: personalNotes !== undefined ? personalNotes : existing.personalNotes,
      personalReminderDeadline: personalReminderDeadline !== undefined ? personalReminderDeadline : existing.personalReminderDeadline,
      updatedAt: new Date().toISOString()
    };

    const all = jsonStore.updateUserApplication(req.user.id, updatedApp);
    res.json({ success: true, application: updatedApp, applications: all });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update application entry: ' + err.message });
  }
});

// DELETE /api/user/applications/:id - Delete tracking item
router.delete('/applications/:id', verifyToken, (req, res) => {
  try {
    const success = jsonStore.deleteUserApplication(req.user.id, req.params.id);
    if (!success) {
      return res.status(404).json({ error: 'Application entry not found.' });
    }
    res.json({ success: true, message: 'Application tracker entry deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete application entry: ' + err.message });
  }
});

export default router;
