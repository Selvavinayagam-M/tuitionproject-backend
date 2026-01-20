const mongoose = require('mongoose');

const resultSchema = new mongoose.Schema({
    exam: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Exam',
        required: true
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true
    },
    marksObtained: {
        type: Number,
        required: true
    },
    grade: {
        type: String
    },
    remarks: {
        type: String
    },
    status: {
        type: String,
        enum: ['Pass', 'Fail', 'Absent'],
        default: 'Absent'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Result', resultSchema);
