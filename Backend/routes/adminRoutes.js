const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

// GET /api/admin/startlotto - เริ่มสร้างรอบหวยใหม่ (ทดแทน /startlotto)
router.get('/startlotto', adminController.startLotto);

// GET /api/admin/siamapi - ดึงข้อมูลจาก Siam API (ทดแทน /getsiamapi)
router.get('/siamapi', adminController.getSiamApi);

// GET /api/admin/siamlimit - ดึงข้อมูล limit จาก Siam (ทดแทน /getsiamlimit)
router.get('/siamlimit', adminController.getSiamLimit);

// GET /api/admin/members - ดึงรายชื่อสมาชิก (ทดแทน /getmember)
router.get('/members', adminController.getMembers);

// GET /api/admin/upline - ดึงข้อมูล upline (ทดแทน /getupline)
router.get('/upline', adminController.getUpline);

// GET /api/admin/lottery/periods/list - รายการรอบหวย (ทดแทน /getlistlottodialy)
router.get('/lottery/periods/list', adminController.getLotteryPeriodsList);

// GET /api/admin/test - ทดสอบ (ทดแทน /test)
router.get('/test', adminController.test);

// GET /api/admin/timezone - ดึงข้อมูล timezone (ทดแทน /timezone)
router.get('/timezone', adminController.getTimezone);

// POST /api/admin/withdraw-requests/:id/approve - อนุมัติถอน
router.post('/withdraw-requests/:id/approve', adminController.approveWithdrawRequest);

module.exports = router;