const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rollNumber: { type: String, required: true, unique: true },
    grade: { type: String, required: true }, // e.g., "Class 10"
    batch: { type: String }, // e.g., "Batch A"
    subjects: [{ type: String }],
    attendance: {
        totalDays: { type: Number, default: 0 },
        presentDays: { type: Number, default: 0 }
    },
    status: {
        type: String,
        enum: ['Active', 'Inactive', 'Pending'],
        default: 'Active'
    },
    feesStatus: {
        type: String,
        enum: ['Paid', 'Pending', 'Unpaid'],
        default: 'Pending'
    },
    parent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' } // Link to Parent User
}, {
    timestamps: true
});

module.exports = mongoose.model('Student', studentSchema);
