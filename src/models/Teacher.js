const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    specialization: { type: String, required: true }, // e.g. "Mathematics"
    assignedBatches: [{ type: String }],
    qualification: { type: String }
}, {
    timestamps: true
});

module.exports = mongoose.model('Teacher', teacherSchema);
