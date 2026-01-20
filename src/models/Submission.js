const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
    assignment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Assignment',
        required: true
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true
    },
    submittedAt: {
        type: Date,
        default: Date.now
    },
    attachmentUrl: {
        type: String,
        required: true
    }, // Supabase file URL
    status: {
        type: String,
        enum: ['Pending', 'Graded'],
        default: 'Pending'
    },
    grade: String,
    feedback: String
}, {
    timestamps: true
});

module.exports = mongoose.model('Submission', submissionSchema);
