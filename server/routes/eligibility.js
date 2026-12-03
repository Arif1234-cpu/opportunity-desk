import express from 'express';
import { jsonStore } from '../utils/jsonStore.js';
import { evaluateEligibility, OUTCOMES } from '../utils/eligibilityEngine.js';

const router = express.Router();

// POST /api/eligibility/match - Match student profile against all scholarships
router.post('/match', (req, res) => {
  try {
    const profile = req.body || {};
    const scholarships = jsonStore.getScholarships({ includeTemplates: false });

    const potentialMatches = [];
    const needsChecking = [];
    const notMatched = [];

    scholarships.forEach(s => {
      const evaluation = evaluateEligibility(s, profile);
      const resultObj = {
        scholarship: s,
        outcome: evaluation.outcome,
        summary: evaluation.summary,
        criteriaBreakdown: evaluation.criteriaBreakdown,
        repayableNote: evaluation.repayableNote
      };

      if (evaluation.outcome === OUTCOMES.POTENTIAL_MATCH) {
        potentialMatches.push(resultObj);
      } else if (evaluation.outcome === OUTCOMES.NEEDS_CHECKING) {
        needsChecking.push(resultObj);
      } else {
        notMatched.push(resultObj);
      }
    });

    res.json({
      success: true,
      profileReceived: profile,
      totalEvaluated: scholarships.length,
      counts: {
        potentialMatches: potentialMatches.length,
        needsChecking: needsChecking.length,
        notMatched: notMatched.length
      },
      results: {
        potentialMatches,
        needsChecking,
        notMatched
      }
    });
  } catch (err) {
    res.status(500).json({ error: 'Eligibility matching failed: ' + err.message });
  }
});

export default router;
