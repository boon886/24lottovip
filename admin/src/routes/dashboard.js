const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { User } = require('../models/User');

const router = express.Router();

router.get('/dashboard', requireAuth, async (req, res) => {
    try {
        const [usersCount, creditAgg, sampleUsers, me] = await Promise.all([
            User.countDocuments({}),
            User.aggregate([
                {
                    $group: {
                        _id: null,
                        totalCreditSum: { $sum: { $ifNull: ['$totalCredit', 0] } },
                        usedCreditSum: { $sum: { $ifNull: ['$usedCredit', 0] } },
                        remainCreditSum: { $sum: { $ifNull: ['$remainCredit', 0] } },
                    },
                },
            ]),
            User.find({}, { username: 1, status: 1, type: 1, remainCredit: 1 })
                .sort({ username: 1 })
                .limit(5)
                .lean(),
            User.findById(req.user.id).lean(),
        ]);

        const credit = creditAgg && creditAgg[0]
            ? {
                total: creditAgg[0].totalCreditSum || 0,
                used: creditAgg[0].usedCreditSum || 0,
                remain: creditAgg[0].remainCreditSum || 0,
            }
            : { total: 0, used: 0, remain: 0 };

        return res.render('dashboard', {
            username: req.user.username,
            me,
            usersCount,
            credit,
            sampleUsers,
        });
    } catch (err) {
        console.error('Dashboard error:', err);
        return res.status(500).send('เกิดข้อผิดพลาดในการโหลดแดชบอร์ด');
    }
});

module.exports = router;



