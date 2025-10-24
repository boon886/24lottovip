const express = require('express');
const router = express.Router();
const cronController = require('../controllers/cronController');

// GET /api/cron/status - ตรวจสอบสถานะ cronjob
router.get('/status', cronController.getStatus);

// GET /api/cron/schedule - ดูตารางเวลาของ cronjob
router.get('/schedule', cronController.getSchedule);

// POST /api/cron/start - เริ่มต้น cronjob
router.post('/start', cronController.startCronJobs);

// POST /api/cron/stop - หยุด cronjob
router.post('/stop', cronController.stopCronJobs);

// POST /api/cron/execute - เรียกใช้งาน cronjob ทันที (สำหรับทดสอบ)
router.post('/execute', cronController.executeNow);

// POST /api/cron/execute-startlotto - เรียกใช้งาน startLotto job ทันที (สำหรับทดสอบ)
router.post('/execute-startlotto', cronController.executeStartLottoNow);

module.exports = router; 