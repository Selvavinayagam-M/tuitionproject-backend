const express = require('express');
const router = express.Router();
const { syncUser, devLogin } = require('../controllers/auth.controller');
const { protect } = require('../middlewares/auth.middleware');

router.post('/sync', protect, syncUser);
router.post('/dev-login', devLogin);

module.exports = router;
