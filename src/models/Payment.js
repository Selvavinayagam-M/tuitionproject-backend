const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
    feeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Fee',
        required: true
    },
    student: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true
    },
    razorpayOrderId: {
        type: String,
        required: true
    },
    razorpayPaymentId: {
        type: String
    },
    razorpaySignature: {
        type: String
    },
    amount: {
        type: Number,
        required: true
    },
    currency: {
        type: String,
        default: 'INR'
    },
    status: {
        type: String,
        enum: ['Created', 'Captured', 'Failed'],
        default: 'Created'
    },
    paidAt: Date
}, {
    timestamps: true
});

module.exports = mongoose.model('Payment', paymentSchema);
