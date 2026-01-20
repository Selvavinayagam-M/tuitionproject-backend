const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middlewares/auth.middleware');
const { getUsers, getAdminStats, deleteUser } = require('../controllers/user.controller');
const { getTeacherStudents, getAllTeachers } = require('../controllers/teacher.controller');
const { createStudent } = require('../controllers/student.controller');
const { getCourses } = require('../controllers/academic.controller');

// Protect all routes and ensure Admin role
router.use(protect);
router.use(authorize('admin'));

router.get('/users', getUsers);
router.delete('/users/:id', deleteUser);
router.get('/stats', getAdminStats);

router.get('/students', getTeacherStudents); // Reusing logic that fetches all students
router.post('/students', createStudent); // New Create Route
router.get('/teachers', getAllTeachers);
router.get('/courses', getCourses);

module.exports = router;
