const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { User } = require('../models/User');
const UserCreditHistory = require('../models/UserCreditHistory');

const router = express.Router();

router.get('/', requireAuth, async (req, res) => {
    try {
        // ดึงข้อมูลผู้ใช้ประเภท member
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const search = req.query.search || '';

        // สร้าง query สำหรับค้นหา
        let query = { type: 'member' };
        if (search) {
            query.$or = [
                { username: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const [users, totalUsers] = await Promise.all([
            User.find(query)
                .select('username email status type totalCredit usedCredit remainCredit createdAt updatedAt')
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            User.countDocuments(query)
        ]);

        // คำนวณข้อมูลสถิติ
        const stats = await User.aggregate([
            { $match: { type: 'member' } },
            {
                $group: {
                    _id: null,
                    totalMembers: { $sum: 1 },
                    activeMembers: {
                        $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] }
                    },
                    inactiveMembers: {
                        $sum: { $cond: [{ $eq: ['$status', 'inactive'] }, 1, 0] }
                    },
                    totalCredit: { $sum: { $ifNull: ['$totalCredit', 0] } },
                    usedCredit: { $sum: { $ifNull: ['$usedCredit', 0] } },
                    remainCredit: { $sum: { $ifNull: ['$remainCredit', 0] } }
                }
            }
        ]);

        const userStats = stats[0] || {
            totalMembers: 0,
            activeMembers: 0,
            inactiveMembers: 0,
            totalCredit: 0,
            usedCredit: 0,
            remainCredit: 0
        };

        const totalPages = Math.ceil(totalUsers / limit);

        return res.render('users', {
            username: req.user.username,
            users,
            userStats,
            currentPage: page,
            totalPages,
            totalUsers,
            limit,
            search,
            hasNextPage: page < totalPages,
            hasPrevPage: page > 1,
            nextPage: page + 1,
            prevPage: page - 1
        });
    } catch (err) {
        console.error('Users page error:', err);
        return res.status(500).send('เกิดข้อผิดพลาดในการโหลดหน้าผู้ใช้');
    }
});

// API สำหรับอัปเดตสถานะผู้ใช้
router.post('/update-status', requireAuth, async (req, res) => {
    try {
        const { userId, status } = req.body;

        if (!userId || !status || !['active', 'inactive', 'suspended'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'ข้อมูลไม่ถูกต้อง'
            });
        }

        await User.findByIdAndUpdate(userId, {
            status,
            updatedAt: new Date()
        });

        return res.json({
            success: true,
            message: 'อัปเดตสถานะผู้ใช้สำเร็จ'
        });
    } catch (err) {
        console.error('Update user status error:', err);
        return res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการอัปเดตสถานะ'
        });
    }
});

// API สำหรับดูรายละเอียดผู้ใช้
router.get('/detail/:id', requireAuth, async (req, res) => {
    try {
        const user = await User.findById(req.params.id).lean();

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบผู้ใช้'
            });
        }

        return res.json({
            success: true,
            user
        });
    } catch (err) {
        console.error('User detail error:', err);
        return res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการดึงข้อมูลผู้ใช้'
        });
    }
});

// API สำหรับบันทึกการฝาก
router.post('/deposit', requireAuth, async (req, res) => {
    try {
        const { userId, amount, note } = req.body;

        if (!userId || !amount || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ข้อมูลไม่ถูกต้อง'
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบผู้ใช้'
            });
        }

        // เก็บข้อมูลเครดิตเดิม
        const oldRemainCredit = user.remainCredit || 0;
        const oldTotalCredit = user.totalCredit || 0;

        // คำนวณเครดิตใหม่
        const newTotalCredit = oldTotalCredit + amount;
        const newRemainCredit = oldRemainCredit + amount;

        // อัปเดตเครดิตในฐานข้อมูล
        await User.findByIdAndUpdate(userId, {
            totalCredit: newTotalCredit,
            remainCredit: newRemainCredit,
            updatedAt: new Date()
        });

        // บันทึกประวัติการฝาก
        await UserCreditHistory.create({
            actor: req.user.id,
            actorUsername: req.user.username,
            target: userId,
            targetUsername: user.username,
            old_credit: oldRemainCredit,
            new_credit: newRemainCredit,
            change_credit: amount,
            note: note || 'การฝากเงินโดย Admin',
            timestamp: new Date(),
            transaction_type: 'admin_deposit'
        });

        console.log(`Admin Deposit: ${req.user.username} added ${amount} credits to ${user.username} (Note: ${note || 'ไม่มี'})`);

        return res.json({
            success: true,
            message: 'บันทึกการฝากสำเร็จ',
            newCredit: newRemainCredit
        });
    } catch (err) {
        console.error('Deposit error:', err);
        return res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการบันทึกการฝาก'
        });
    }
});

// API สำหรับบันทึกการถอน
router.post('/withdraw', requireAuth, async (req, res) => {
    try {
        const { userId, amount, note } = req.body;

        if (!userId || !amount || amount <= 0) {
            return res.status(400).json({
                success: false,
                message: 'ข้อมูลไม่ถูกต้อง'
            });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'ไม่พบผู้ใช้'
            });
        }

        // ตรวจสอบเครดิตคงเหลือ
        const oldRemainCredit = user.remainCredit || 0;
        if (amount > oldRemainCredit) {
            return res.status(400).json({
                success: false,
                message: 'เครดิตคงเหลือไม่เพียงพอ'
            });
        }

        // คำนวณเครดิตใหม่
        const newRemainCredit = oldRemainCredit - amount;
        const newUsedCredit = (user.usedCredit || 0) + amount;

        // อัปเดตเครดิตในฐานข้อมูล
        await User.findByIdAndUpdate(userId, {
            remainCredit: newRemainCredit,
            usedCredit: newUsedCredit,
            updatedAt: new Date()
        });

        // บันทึกประวัติการถอน
        await UserCreditHistory.create({
            actor: req.user.id,
            actorUsername: req.user.username,
            target: userId,
            targetUsername: user.username,
            old_credit: oldRemainCredit,
            new_credit: newRemainCredit,
            change_credit: -amount, // ใช้ค่าลบสำหรับการถอน
            note: note || 'การถอนเงินโดย Admin',
            timestamp: new Date(),
            transaction_type: 'admin_withdraw'
        });

        console.log(`Admin Withdraw: ${req.user.username} deducted ${amount} credits from ${user.username} (Note: ${note || 'ไม่มี'})`);

        return res.json({
            success: true,
            message: 'บันทึกการถอนสำเร็จ',
            newCredit: newRemainCredit
        });
    } catch (err) {
        console.error('Withdraw error:', err);
        return res.status(500).json({
            success: false,
            message: 'เกิดข้อผิดพลาดในการบันทึกการถอน'
        });
    }
});

module.exports = router;
