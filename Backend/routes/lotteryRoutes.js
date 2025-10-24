const express = require('express');
const router = express.Router();
const lotteryController = require('../controllers/lotteryController');

// ✅ Specific routes ต้องอยู่ก่อน parameterized routes
// GET /api/lottery/periods - ดึงข้อมูลรอบหวยทั้งหมด
router.get('/periods', lotteryController.getAllPeriods);

// GET /api/lottery/periods/date/:date - ดึงข้อมูลรอบหวยตามวันที่
router.get('/periods/date/:date', lotteryController.getAllPeriodsByDate);

// GET /api/lottery/periods/open - ดึงข้อมูลรอบหวยที่ยังไม่ปิด
router.get('/periods/open', lotteryController.getOpenPeriods);

// GET /api/lottery/periods/closed - ดึงข้อมูลผลหวยที่ปิดแล้ว (ใหม่)
router.get('/periods/closed', lotteryController.getClosedPeriods);

// GET /api/lottery/periods/closed/date/:date - ดึงข้อมูลผลหวยที่ปิดแล้วตามวันที่ (ใหม่)
router.get('/periods/closed/date/:date', lotteryController.getClosedPeriodsByDate);

// GET /api/lottery/categories - ดึงข้อมูล lotto_categories (ใหม่)
router.get('/categories', lotteryController.getLotteryCategories);

// GET /api/lottery/periods/daily - ดึงข้อมูลหวยรายวัน
router.get('/periods/daily', lotteryController.getDailyLottery);

// GET /api/lottery/periods/categorized - ดึงข้อมูลหวยแบบแยกหมวดหมู่
router.get('/periods/categorized', lotteryController.getLotteryPeriodsByCategory);

// POST /api/lottery/periods - สร้างรอบหวยใหม่
router.post('/periods', lotteryController.createPeriod);

// ✅ Parameterized routes อยู่หลัง specific routes
// GET /api/lottery/periods/:id - ดึงข้อมูลรอบหวยตาม ID
router.get('/periods/:id', lotteryController.getPeriodById);

// PUT /api/lottery/periods/:id - อัพเดทข้อมูลรอบหวย
router.put('/periods/:id', lotteryController.updatePeriod);

// PUT /api/lottery/periods/:id/result - อัปเดตผลหวย
router.put('/periods/:id/result', lotteryController.updateLotteryResult);

// GET /api/lottery/:id - ดึงข้อมูลหวยตาม ID (ต้องอยู่หลัง /periods routes)
router.get('/:id', lotteryController.getLotteryById);

module.exports = router;
