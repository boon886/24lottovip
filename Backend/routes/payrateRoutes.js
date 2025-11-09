const express = require('express');
const router = express.Router();
const payrateController = require('../controllers/payrateController');
const authMiddleware = require('../middleware/auth');

// POST /api/payrate/multiple - อัปเดต payRates สำหรับหลาย users
router.post('/multiple', authMiddleware, payrateController.updateMultiple);

module.exports = router;

