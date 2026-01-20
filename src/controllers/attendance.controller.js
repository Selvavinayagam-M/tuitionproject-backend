const Attendance = require('../models/Attendance');

// @desc    Mark Attendance
// @route   POST /api/attendance
// @access  Private (Teacher)
exports.markAttendance = async (req, res) => {
    try {
        const { batchId, date, records } = req.body;

        let attendance = await Attendance.findOne({ batch: batchId, date: new Date(date) });

        if (attendance) {
            // Update existing
            attendance.records = records;
            attendance.markedBy = req.user.id; // From auth middleware
            await attendance.save();
        } else {
            // Create new
            attendance = await Attendance.create({
                batch: batchId,
                date: new Date(date),
                records,
                markedBy: req.user.id
            });
        }

        res.status(200).json({ success: true, data: attendance });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

// @desc    Get Attendance History
// @route   GET /api/attendance/:batchId
// @access  Private
exports.getAttendance = async (req, res) => {
    try {
        const history = await Attendance.find({ batch: req.params.batchId }).sort({ date: -1 });
        res.status(200).json({ success: true, data: history });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};
