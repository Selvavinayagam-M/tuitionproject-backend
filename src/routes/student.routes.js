const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth.middleware');
const { getDashboardStats, getMyAttendance, getMyFees, getMyAssignments, getMyExams } = require('../controllers/student.controller');
const { getAssignments } = require('../controllers/cms.controller'); // Reuse generic or make specific?

// Apply protection
router.use(protect);

router.get('/dashboard', getDashboardStats);
router.get('/attendance', getMyAttendance);
router.get('/fees', getMyFees);
router.get('/assignments', getMyAssignments);
router.get('/exams', getMyExams);
// Reuse generic CMS controller but technically filter by batch in the frontend or update controller to support query params
// For now, let's keep it simple. Real impl would filter by student's batch.

module.exports = router;
