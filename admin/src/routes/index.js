const express = require('express');
const { requireAuth } = require('../middleware/auth');
const UserCreditHistory = require('../models/UserCreditHistory');

const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  return res.redirect('/dashboard');
});

// Withdraw Requests page
router.get('/withdraw-requests', requireAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const search = (req.query.search || '').trim();

    // ดึงเฉพาะรายการที่ note ระบุว่า 'withdraw' เท่านั้น
    const baseQuery = { note: 'withdraw' };
    let query = { ...baseQuery };
    if (search) {
      // ค้นหาจาก username หรือตัวอักษรใน note โดยยังยึดเงื่อนไขหลัก (note = 'withdraw')
      const searchOr = [
        { actorUsername: { $regex: search, $options: 'i' } },
        { targetUsername: { $regex: search, $options: 'i' } },
        { note: { $regex: search, $options: 'i' } }
      ];
      query = { $and: [baseQuery, { $or: searchOr }] };
    }

    const [rows, total] = await Promise.all([
      UserCreditHistory.find(query)
        .sort({ timestamp: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      UserCreditHistory.countDocuments(query),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return res.render('withdraw-requests', {
      username: req.user.username,
      rows,
      currentPage: page,
      totalPages,
      total,
      limit,
      search,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
      nextPage: page + 1,
      prevPage: page - 1,
    });
  } catch (err) {
    console.error('Withdraw requests page error:', err);
    return res.status(500).send('เกิดข้อผิดพลาดในการโหลดหน้าแจ้งถอน');
  }
});

module.exports = router;

