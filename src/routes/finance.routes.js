const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth.middleware');
const { createOrder, verifyPayment, getHistory, getRevenueAnalytics } = require('../controllers/finance.controller');

router.use(protect);

router.post('/order', createOrder);
router.post('/verify', verifyPayment);
router.get('/history', getHistory);
router.get('/analytics', getRevenueAnalytics);

module.exports = router;
