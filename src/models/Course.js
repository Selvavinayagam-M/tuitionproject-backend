const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add a course name'],
        unique: true,
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Please add a description']
    },
    duration: {
        type: String, // e.g., "1 Year", "6 Months"
        required: true
    },
    fees: {
        type: Number,
        required: true
    },
    subjects: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Subject'
    }],
    isActive: {
        type: Boolean,
        default: true
    },
    image: {
        type: String,
        default: 'default-course.jpg'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Course', courseSchema);
