const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/auth.middleware');
const { createTicket, getMyTickets } = require('../controllers/support.controller');

router.use(protect);

router.post('/tickets', createTicket);
router.get('/tickets', getMyTickets);

module.exports = router;
