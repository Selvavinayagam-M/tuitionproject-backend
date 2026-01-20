const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    supabaseUid: {
        type: String,
        required: true,
        unique: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    role: {
        type: String,
        enum: ['admin', 'student', 'teacher', 'parent'],
        default: 'student'
    },
    name: {
        type: String,
        required: true
    },
    // Link to specific role profiles
    studentProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'Student' },
    teacherProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher' },
    parentProfile: { type: mongoose.Schema.Types.ObjectId, ref: 'Parent' },
}, {
    timestamps: true
});

module.exports = mongoose.model('User', userSchema);
