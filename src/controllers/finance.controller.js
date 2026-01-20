const Stripe = require('stripe');
const Payment = require('../models/Payment');
const Fee = require('../models/Fee');

// Initialize Stripe
// NOTE: Make sure STRIPE_SECRET_KEY is in .env
const stripe = Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder');

// @desc    Create Stripe Payment Intent
// @route   POST /api/finance/order
// @access  Private (Student/Parent)
exports.createOrder = async (req, res) => {
    try {
        const { feeId } = req.body;
        const fee = await Fee.findById(feeId);

        if (!fee) {
            return res.status(404).json({ success: false, message: 'Fee record not found' });
        }

        // Create a PaymentIntent with the order amount and currency
        const paymentIntent = await stripe.paymentIntents.create({
            amount: fee.amount * 100, // Amount in paise/cents
            currency: 'inr',
            metadata: {
                feeId: fee._id.toString(),
                studentId: fee.student.toString()
            },
            automatic_payment_methods: {
                enabled: true,
            },
        });

        res.status(200).json({
            success: true,
            data: {
                clientSecret: paymentIntent.client_secret,
                paymentIntentId: paymentIntent.id,
                feeId: fee._id,
                amount: fee.amount
            }
        });
    } catch (err) {
        console.error('Stripe Payment Intent Error:', err);
        res.status(500).json({ success: false, message: 'Payment initiation failed', error: err.message });
    }
};

// @desc    Verify Payment (Check Intent Status)
// @route   POST /api/finance/verify
// @access  Private
exports.verifyPayment = async (req, res) => {
    try {
        const { paymentIntentId, feeId } = req.body;

        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

        if (paymentIntent.status === 'succeeded') {
            // Payment Success

            // 1. Update Fee Status
            const fee = await Fee.findById(feeId);
            if (fee) {
                if (fee.status !== 'Paid') {
                    fee.status = 'Paid';
                    await fee.save();

                    // 2. Log Payment (Only if not already logged)
                    // Check if payment already exists to prevent duplicates if verified multiple times
                    const existingPayment = await Payment.findOne({ stripePaymentIntentId: paymentIntent.id });

                    if (!existingPayment) {
                        await Payment.create({
                            feeId,
                            student: req.user.profileId,
                            stripePaymentIntentId: paymentIntent.id,
                            amount: paymentIntent.amount / 100, // Convert back to main unit
                            status: 'Captured', // or 'Succeeded'
                            paidAt: Date.now()
                        });
                    }
                }
            }

            res.status(200).json({ success: true, message: 'Payment verified successfully' });
        } else {
            res.status(400).json({ success: false, message: 'Payment not successful', status: paymentIntent.status });
        }
    } catch (err) {
        console.error('Payment Verification Error:', err);
        res.status(500).json({ success: false, message: 'Payment verification failed', error: err.message });
    }
};

// @desc    Get My Payment History
// @route   GET /api/finance/history
// @access  Private
exports.getHistory = async (req, res) => {
    try {
        const history = await Payment.find({ student: req.user.profileId })
            .populate('feeId', 'amount dueDate')
            .sort({ paidAt: -1 });
        res.status(200).json({ success: true, data: history });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

// @desc    Get Revenue Analytics (Chart Data)
// @route   GET /api/finance/analytics
// @access  Private (Admin)
exports.getRevenueAnalytics = async (req, res) => {
    try {
        const months = 6;
        const today = new Date();
        const analyticsData = [];

        for (let i = 5; i >= 0; i--) {
            const start = new Date(today.getFullYear(), today.getMonth() - i, 1);
            const end = new Date(today.getFullYear(), today.getMonth() - i + 1, 0);

            const monthName = start.toLocaleString('default', { month: 'short' });

            const [revenue, pending] = await Promise.all([
                Fee.aggregate([
                    { $match: { status: 'Paid', updatedAt: { $gte: start, $lte: end } } },
                    { $group: { _id: null, total: { $sum: '$amount' } } }
                ]),
                Fee.aggregate([
                    { $match: { status: 'Pending', dueDate: { $gte: start, $lte: end } } },
                    { $group: { _id: null, total: { $sum: '$amount' } } }
                ])
            ]);

            analyticsData.push({
                month: monthName,
                revenue: revenue[0] ? revenue[0].total : 0,
                pending: pending[0] ? pending[0].total : 0
            });
        }

        // Format for Chart.js
        const chartData = {
            labels: analyticsData.map(d => d.month),
            datasets: [
                {
                    label: 'Revenue (₹)',
                    data: analyticsData.map(d => d.revenue),
                    borderColor: 'rgb(75, 192, 192)',
                    backgroundColor: 'rgba(75, 192, 192, 0.5)',
                },
                {
                    label: 'Pending (₹)',
                    data: analyticsData.map(d => d.pending),
                    borderColor: 'rgb(255, 99, 132)',
                    backgroundColor: 'rgba(255, 99, 132, 0.5)',
                }
            ]
        };

        res.status(200).json({ success: true, data: chartData });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};
