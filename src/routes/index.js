const express = require('express');
const router = express.Router();

const adminRoutes = require('./admin.routes');
const teacherRoutes = require('./teacher.routes');
const studentRoutes = require('./student.routes');
const financeRoutes = require('./finance.routes');

router.use('/admin', adminRoutes);
router.use('/teacher', teacherRoutes);
router.use('/student', studentRoutes);
router.use('/finance', financeRoutes);

router.get('/health', (req, res) => {
    res.status(200).json({ success: true, message: 'Server is running' });
});

module.exports = router;
