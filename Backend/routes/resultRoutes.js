const express = require('express');
const router = express.Router();
const resultController = require('../controllers/resultController');

// ⚠️ IMPORTANT: Specific routes ต้องมาก่อน parameterized routes เสมอ

// POST /api/results/input - บันทึกผลหวย (ทดแทน /inputaward)
router.post('/input', resultController.inputResult);

// GET /api/results/input - บันทึกผลหวย (รองรับ query parameters)
router.get('/input', resultController.inputResult);

// POST /api/results/reset - รีเซ็ตผลหวย (ทดแทน /resetaward)
router.post('/reset', resultController.resetResult);

// POST /api/results/update - อัพเดทผลหวย (ทดแทน /updateresult)
router.post('/update', resultController.updateResult);

// GET /api/results/:periodId - ดึงผลหวยตาม periodId (ทดแทน /getlottoresult)
// ⚠️ ต้องมาท้ายสุดเพราะใช้ parameter
router.get('/:periodId', resultController.getResultByPeriod);

module.exports = router;
