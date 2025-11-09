const express = require('express');
const router = express.Router();
const memberController = require('../controllers/memberController');
const authMiddleware = require('../middleware/auth');

// POST /api/member/:id/payrate - อัปเดต payRates ของ member
router.post('/:id/payrate', authMiddleware, memberController.updatePayRate);

// POST /api/member/:id/copy-payrate - คัดลอก payRate จาก lotto หนึ่งไปยัง lotto อื่นๆ
router.post('/:id/copy-payrate', authMiddleware, memberController.copyPayRate);

module.exports = router;

