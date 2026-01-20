const Ticket = require('../models/Ticket');

// @desc    Create New Ticket
// @route   POST /api/support/tickets
// @access  Private (Student)
exports.createTicket = async (req, res) => {
    try {
        const { subject, message, category } = req.body;

        const ticket = await Ticket.create({
            student: req.user.profileId,
            subject,
            message,
            category
        });

        res.status(201).json({ success: true, data: ticket });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};

// @desc    Get My Tickets
// @route   GET /api/support/tickets
// @access  Private (Student)
exports.getMyTickets = async (req, res) => {
    try {
        const tickets = await Ticket.find({ student: req.user.profileId }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: tickets });
    } catch (err) {
        res.status(500).json({ success: false, message: 'Server Error', error: err.message });
    }
};
