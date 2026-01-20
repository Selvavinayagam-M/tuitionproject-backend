const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth.middleware');
const { getBatches, getSubjects } = require('../controllers/academic.controller');
const { markAttendance, getAttendance } = require('../controllers/attendance.controller');
const { createAssignment, getAssignments, createExam } = require('../controllers/cms.controller');
const {
    getTeacherStudents,
    addStudentToBatch,
    removeStudentFromBatch,
    createMockBatch,
    deleteBatch,
    updateTeacherSettings,
    getDashboardData
} = require('../controllers/teacher.controller');

// Apply protection to all teacher routes
// Ideally add authorized('teacher', 'admin') middleware too
router.use(protect);

router.get('/dashboard', getDashboardData);

// Academic Routes
router.get('/batches', getBatches);
router.get('/subjects', getSubjects);

// Attendance Routes
router.post('/attendance', markAttendance);
router.get('/attendance/:batchId', getAttendance);

// CMS Routes
router.post('/assignments', createAssignment);
router.get('/assignments', getAssignments);
router.post('/exams', createExam);



// Student Management
router.get('/students', getTeacherStudents);
router.post('/students/add-batch', addStudentToBatch);
router.post('/students/remove-batch', removeStudentFromBatch);

// Mock Batch Management
router.post('/batches/mock', createMockBatch);
router.delete('/batches/:id', deleteBatch);

// Settings
router.put('/settings', updateTeacherSettings);

module.exports = router;
