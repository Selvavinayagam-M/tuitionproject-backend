const User = require('../models/User');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const Fee = require('../models/Fee');

// @desc    Get All Users (Admin)
// @route   GET /api/admin/users
// @access  Private (Admin)
exports.getUsers = async (req, res) => {
    try {
        // Simple fetch for now, can add pagination/filtering
        const users = await User.find().select('-password').sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: users });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

// @desc    Get Admin Dashboard Stats
// @route   GET /api/admin/stats
// @access  Private (Admin)
exports.getAdminStats = async (req, res) => {
    try {
        const startOfMonth = new Date();
        startOfMonth.setDate(1);
        startOfMonth.setHours(0, 0, 0, 0);

        const [studentCount, teacherCount, totalRevenue, newAdmissions, pendingDues] = await Promise.all([
            Student.countDocuments(),
            Teacher.countDocuments(),
            Fee.aggregate([
                { $match: { status: 'Paid' } },
                { $group: { _id: null, total: { $sum: '$amount' } } }
            ]),
            Student.countDocuments({ createdAt: { $gte: startOfMonth } }),
            Fee.aggregate([
                { $match: { status: 'Pending' } },
                { $group: { _id: null, total: { $sum: '$amount' } } }
            ])
        ]);

        res.status(200).json({
            success: true,
            data: {
                totalStudents: studentCount,
                totalTeachers: teacherCount,
                totalRevenue: totalRevenue[0] ? totalRevenue[0].total : 0,
                newAdmissions: newAdmissions,
                pendingDues: pendingDues[0] ? pendingDues[0].total : 0,
                activeBatches: 5 // Placeholder or fetch real count
            }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

// @desc    Delete User
// @route   DELETE /api/admin/users/:id
// @access  Private (Admin)
exports.deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Logic to cleanup related profile (Student/Teacher) profiles would go here
        // For now, just deleting the auth user
        await user.deleteOne();

        res.status(200).json({ success: true, message: 'User deleted' });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};
