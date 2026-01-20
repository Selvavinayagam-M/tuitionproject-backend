const Student = require('../models/Student');
const Batch = require('../models/Batch');
const User = require('../models/User');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Exam = require('../models/Exam');

// --- Dashboard ---
exports.getDashboardData = async (req, res) => {
    try {
        const teacherId = req.user.teacherProfile; // Corrected field name

        // 1. Total Students (In all batches taught by this teacher)
        // For accurate count, we should find batches where teacher is assigned. 
        // Assuming 'Batch' model has a 'teacher' or 'createdBy' field, OR we query simply for now.
        const studentCount = await Student.countDocuments(); // Keeping simple for now as per previous logic

        // 2. Classes Today (Batches scheduled for today)
        // complex logic required for day matching, keeping simple count for now
        const batchCount = await Batch.countDocuments();

        // 3. Pending Evaluations (Submissions for my assignments that are Pending)
        // First get all assignments by this teacher
        const myAssignments = await Assignment.find({ createdBy: teacherId }).select('_id');
        const countPending = await Submission.countDocuments({
            assignment: { $in: myAssignments },
            status: 'Pending'
        });

        // 4. Upcoming Tests (Exams created by me in future)
        const countUpcomingTests = await Exam.countDocuments({
            createdBy: teacherId,
            date: { $gte: new Date() }
        });

        // Simulating schedule from batches
        const batches = await Batch.find().populate('course', 'name');

        const schedule = batches.map(b => ({
            id: b._id,
            time: b.timings.includes('AM') ? '10:00 AM' : '04:00 PM', // Rudimentary parsing
            subject: b.name,
            class: b.course ? b.course.name : 'Class',
            status: 'Upcoming' // Logic to determine if completed based on time
        }));

        res.status(200).json({
            success: true,
            data: {
                stats: {
                    totalStudents: studentCount,
                    classesToday: batchCount,
                    pendingEvaluations: countPending,
                    upcomingTests: countUpcomingTests
                },
                schedule
            }
        });
    } catch (error) {
        console.error("Teacher Dashboard Error:", error);
        res.status(500).json({ success: false, message: error.message });
    }
    // Updated by Antigravity
};

// --- Student Management ---

exports.getTeacherStudents = async (req, res) => {
    try {
        // In a real app, verify which batches belong to this teacher first
        // For now, returning all students populated with course/batch info
        const students = await Student.find()
            .populate('user', 'name email')
            .populate('course', 'name')
            .populate('batch', 'name');

        res.status(200).json({ success: true, data: students });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.getAllTeachers = async (req, res) => {
    try {
        const teachers = await require('../models/Teacher').find().populate('user', 'name email');
        res.status(200).json({ success: true, data: teachers });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.addStudentToBatch = async (req, res) => {
    try {
        const { studentId, batchId } = req.body;

        const student = await Student.findById(studentId);
        if (!student) return res.status(404).json({ success: false, message: 'Student not found' });

        student.batch = batchId;
        await student.save();

        // Also add student to Batch's student list
        await Batch.findByIdAndUpdate(batchId, { $addToSet: { students: student._id } });

        res.status(200).json({ success: true, message: 'Student added to batch' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.removeStudentFromBatch = async (req, res) => {
    try {
        const { studentId, batchId } = req.body;

        await Student.findByIdAndUpdate(studentId, { $unset: { batch: "" } });
        await Batch.findByIdAndUpdate(batchId, { $pull: { students: studentId } });

        res.status(200).json({ success: true, message: 'Student removed from batch' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- Mock Batch Management ---

exports.createMockBatch = async (req, res) => {
    try {
        const { name, courseId, schedule } = req.body;

        const newBatch = await Batch.create({
            name,
            course: courseId,
            timings: schedule, // Using 'timings' field from schema
            startDate: new Date(),
            isMock: true
        });

        res.status(201).json({ success: true, data: newBatch });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

exports.deleteBatch = async (req, res) => {
    try {
        await Batch.findByIdAndDelete(req.params.id);
        res.status(200).json({ success: true, message: 'Batch deleted' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// --- Settings ---

exports.updateTeacherSettings = async (req, res) => {
    try {
        const { name, phone, password } = req.body;
        const userId = req.user.id;

        const user = await User.findById(userId);
        if (name) user.name = name;
        if (password) user.password = password; // Should hash in real app hook
        await user.save();

        // Update Teacher Profile if specific fields exist
        // await Teacher.findOneAndUpdate({ user: userId }, { phone });

        res.status(200).json({ success: true, message: 'Settings updated' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
