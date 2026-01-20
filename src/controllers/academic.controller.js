const Course = require('../models/Course');
const Batch = require('../models/Batch');
const Subject = require('../models/Subject');

// @desc    Get all batches
// @route   GET /api/academic/batches
// @access  Private (Teacher/Admin)
exports.getBatches = async (req, res) => {
    try {
        const batches = await Batch.find()
            .populate('course', 'name')
            .populate('students', 'name email'); // Populate students for attendance
        res.status(200).json({ success: true, count: batches.length, data: batches });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

// @desc    Get all subjects
// @route   GET /api/academic/subjects
// @access  Private
exports.getSubjects = async (req, res) => {
    try {
        const subjects = await Subject.find().populate('course', 'name');
        res.status(200).json({ success: true, count: subjects.length, data: subjects });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

// @desc    Get all courses
// @route   GET /api/academic/courses
// @access  Private
exports.getCourses = async (req, res) => {
    try {
        const courses = await Course.find();
        res.status(200).json({ success: true, count: courses.length, data: courses });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};
