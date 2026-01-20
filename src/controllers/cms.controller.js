const Assignment = require('../models/Assignment');
const Exam = require('../models/Exam');
const Notice = require('../models/Notice');

// --- Assignments ---

// @desc    Create Assignment
// @route   POST /api/cms/assignments
// @access  Private (Teacher)
exports.createAssignment = async (req, res) => {
    try {
        const assignment = await Assignment.create({
            ...req.body,
            createdBy: req.user.id
        });
        res.status(201).json({ success: true, data: assignment });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

// @desc    Get Assignments
// @route   GET /api/cms/assignments
// @access  Private
exports.getAssignments = async (req, res) => {
    try {
        const assignments = await Assignment.find()
            .populate('subject', 'name')
            .populate('batch', 'name')
            .sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: assignments });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

// --- Exams ---

// @desc    Create Exam
// @route   POST /api/cms/exams
// @access  Private (Teacher)
exports.createExam = async (req, res) => {
    try {
        const exam = await Exam.create({
            ...req.body,
            createdBy: req.user.id
        });
        res.status(201).json({ success: true, data: exam });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};
