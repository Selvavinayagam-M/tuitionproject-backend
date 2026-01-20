const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    },
    audience: {
        type: String,
        enum: ['All', 'Student', 'Teacher', 'Parent'],
        default: 'All'
    },
    batch: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Batch'
    }, // Optional: Target specific batch
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin', // Or User with role
        required: true
    },
    isImportant: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Notice', noticeSchema);
