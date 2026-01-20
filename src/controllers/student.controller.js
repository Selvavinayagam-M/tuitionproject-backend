const Student = require('../models/Student');
const User = require('../models/User'); // Added User import
const Attendance = require('../models/Attendance');
const Assignment = require('../models/Assignment');
const Fee = require('../models/Fee');
const Batch = require('../models/Batch');

// @desc    Create a new Student (Admin)
// @route   POST /api/admin/students
// @access  Private (Admin)
exports.createStudent = async (req, res) => {
    try {
        const { firstName, lastName, email, phone, parentName, gender, dob, address, grade, board, batch, status, feesStatus } = req.body;

        // 1. Check if user exists
        const emailToCheck = email || `student${Date.now()}@tuition.com`; // Fallback email
        let user = await User.findOne({ email: emailToCheck });
        if (user) {
            return res.status(400).json({ success: false, message: 'User with this email already exists' });
        }

        // 2. Create User (Placeholder Supabase UID for local users)
        const supabaseUid = `local_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        user = await User.create({
            supabaseUid,
            email: emailToCheck,
            name: `${firstName} ${lastName}`,
            role: 'student'
        });

        // 3. Generate Roll Number (Simple auto-increment logic or random unique)
        const count = await Student.countDocuments();
        const rollNumber = `R${new Date().getFullYear()}${(count + 1).toString().padStart(4, '0')}`;

        // 4. Create Student Profile
        const student = await Student.create({
            user: user._id,
            rollNumber,
            grade: grade ? `Class ${grade}` : 'Unknown',
            batch: batch || 'Morning-A',
            status: status || 'Active',
            feesStatus: feesStatus || 'Pending'
            // parent: parentId // If parent exists, link here. For now skipping parent creation logic to keep simple.
        });

        // 5. Link Student to User
        user.studentProfile = student._id;
        await user.save();

        res.status(201).json({
            success: true,
            data: {
                student,
                user
            }
        });
    } catch (err) {
        console.error("Create Student Error:", err);
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

// @desc    Get Student Dashboard Stats
// @route   GET /api/student/dashboard
// @access  Private (Student)
exports.getDashboardStats = async (req, res) => {
    try {
        const studentId = req.user.profileId; // Assuming auth middleware attaches profileId

        // Parallel data fetching for performance
        const [attendance, assignments, fees, studentProfile] = await Promise.all([
            Attendance.find({ 'records.student': studentId }),
            Assignment.find({ batch: req.user.batchId }), // Assuming user has batchId
            Fee.find({ student: studentId, status: 'Pending' }),
            Student.findById(studentId).populate('batch')
        ]);

        // Calculate Attendance %
        let totalDays = attendance.length;
        let presentDays = 0;
        attendance.forEach(day => {
            const record = day.records.find(r => r.student.toString() === studentId);
            if (record && record.status === 'Present') presentDays++;
        });
        const attendancePercentage = totalDays === 0 ? 0 : Math.round((presentDays / totalDays) * 100);

        // Fetch Next Test
        const nextExam = await require('../models/Exam').findOne({
            batch: req.user.batchId,
            date: { $gte: new Date() }
        }).sort({ date: 1 }).limit(1).populate('subject', 'name');

        res.status(200).json({
            success: true,
            data: {
                student: studentProfile,
                stats: {
                    attendancePercentage,
                    classesAttended: presentDays,
                    totalClasses: totalDays,
                    pendingFees: fees.reduce((acc, fee) => acc + fee.amount, 0),
                    pendingAssignments: assignments.length,
                    nextTest: nextExam ? {
                        subject: nextExam.subject ? nextExam.subject.name : nextExam.title,
                        date: new Date(nextExam.date).toLocaleDateString()
                    } : null
                }
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

// @desc    Get My Attendance
// @route   GET /api/student/attendance
// @access  Private
exports.getMyAttendance = async (req, res) => {
    try {
        const studentId = req.user.profileId;
        const history = await Attendance.find({ 'records.student': studentId })
            .select('date records')
            .sort({ date: -1 });

        // Transform for frontend
        const myHistory = history.map(day => {
            const record = day.records.find(r => r.student.toString() === studentId);
            return {
                _id: day._id,
                date: day.date,
                status: record ? record.status : 'Absent',
                remarks: record ? record.remarks : ''
            };
        });

        res.status(200).json({ success: true, data: myHistory });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

// @desc    Get My Fees
// @route   GET /api/student/fees
// @access  Private
exports.getMyFees = async (req, res) => {
    try {
        const studentId = req.user.profileId;
        const fees = await Fee.find({ student: studentId }).sort({ dueDate: 1 });
        res.status(200).json({ success: true, data: fees });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

// @desc    Get My Assignments
// @route   GET /api/student/assignments
// @access  Private
exports.getMyAssignments = async (req, res) => {
    try {
        const student = await Student.findById(req.user.profileId);
        if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

        const assignments = await Assignment.find({ batch: student.batch })
            .populate('subject', 'name')
            .sort({ dueDate: 1 });

        res.status(200).json({ success: true, data: assignments });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

// @desc    Get My Exams
// @route   GET /api/student/exams
// @access  Private
exports.getMyExams = async (req, res) => {
    try {
        const student = await Student.findById(req.user.profileId);
        if (!student) return res.status(404).json({ success: false, message: 'Student profile not found' });

        // Fetch exams for the student's batch
        const exams = await require('../models/Exam').find({ batch: student.batch }).sort({ date: 1 });

        res.status(200).json({ success: true, data: exams });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};
