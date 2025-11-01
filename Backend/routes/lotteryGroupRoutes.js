const express = require('express');
const router = express.Router();
const lotteryGroupController = require('../controllers/lotteryGroupController');

// GET /api/lottery-groups - ดึงข้อมูลกลุ่มหวยทั้งหมด
router.get('/', lotteryGroupController.getAllGroups);

// GET /api/lottery-groups/code/:code - ดึงข้อมูลกลุ่มหวยตาม code
router.get('/code/:code', lotteryGroupController.getGroupByCode);

// POST /api/lottery-groups - สร้างกลุ่มหวยใหม่
router.post('/', lotteryGroupController.createGroup);

// GET /api/lottery-groups/:id - ดึงข้อมูลกลุ่มหวยตาม ID
router.get('/:id', lotteryGroupController.getGroupById);

// PUT /api/lottery-groups/:id - อัพเดทข้อมูลกลุ่มหวย
router.put('/:id', lotteryGroupController.updateGroup);

// DELETE /api/lottery-groups/:id - ลบกลุ่มหวย
router.delete('/:id', lotteryGroupController.deleteGroup);

module.exports = router;

