const express = require('express');
const router = express.Router();
const betController = require('../controllers/betController');

// POST /api/bets - สร้างการเดิมพันใหม่
router.post('/', betController.createBet);

// GET /api/bets/balance - ดึงข้อมูลยอดเงิน
router.get('/balance', betController.getBalance);

// GET /api/bets/bills - ดึงใบเสร็จการเดิมพัน
router.get('/bills', betController.getBills);

// GET /api/bets/bills/list - รายการใบเสร็จ (ใช้ getBills แทน)
router.get('/bills/list', betController.getBills);

// GET /api/bets/tickets - ดึงรายการโพยหวยของผู้ใช้
router.get('/tickets', betController.getLotteryTickets);

// GET /api/bets/tickets/:billId/details - ดึงรายละเอียดรายการแทง
router.get('/tickets/:billId/details', betController.getTicketDetails);

// GET /api/bets/test/upline - ทดสอบฟังก์ชัน getUpline
router.get('/test/upline', betController.testGetUpline);

// GET /api/bets/test/payrates - ดึงข้อมูล pay_rates
router.get('/test/payrates', betController.getPayRates);

// GET /api/bets/test/users - ดึงข้อมูล users
router.get('/test/users', betController.getUsers);

// GET /api/bets/categories - ดึงกลุ่มหวย (lottery categories)
router.get('/categories', betController.getCategories);

// GET /api/bets/user/:userId - ดึงรายการแทงของผู้ใช้
router.get('/user/:userId', betController.getUserBets);

// GET /api/bets/:betId - ดึงข้อมูลการแทงตาม betId (ต้องมาท้ายสุดเพราะเป็น generic route)
router.get('/:betId', betController.getBetById);

module.exports = router;
