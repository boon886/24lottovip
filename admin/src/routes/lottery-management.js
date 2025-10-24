const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Import models
const LotteryCategory = require('../models/LotteryCategory');
const Lottery = require('../models/Lottery');

// เส้นทางหลักสำหรับหน้าจัดการหวย
router.get('/', async (req, res) => {
    try {
        // ดึงข้อมูลกลุ่มหวยทั้งหมดพร้อม populate ข้อมูลหวยจาก items
        const categories = await LotteryCategory.find({})
            .populate('items')
            .sort({ sortOrder: 1 });

        // เรียงลำดับหวยในแต่ละกลุ่มตามเวลาปิด
        categories.forEach(category => {
            if (category.items && category.items.length > 0) {
                category.items.sort((a, b) => {
                    const timeA = a.timeclose || a.closeTime || '23:59';
                    const timeB = b.timeclose || b.closeTime || '23:59';
                    return timeA.localeCompare(timeB);
                });
            }
        });

        res.render('lottery-management', {
            title: 'จัดการหวย',
            categories: categories
        });
    } catch (error) {
        console.error('Error loading lottery management page:', error);
        res.status(500).render('error', {
            message: 'เกิดข้อผิดพลาดในการโหลดหน้าจัดการหวย'
        });
    }
});

// API สำหรับดึงข้อมูลหวยตามกลุ่ม
router.get('/api/lotteries/category/:categoryId', async (req, res) => {
    try {
        const { categoryId } = req.params;

        // ดึงข้อมูลกลุ่มหวยพร้อม populate ข้อมูลหวยจาก items
        const category = await LotteryCategory.findById(categoryId)
            .populate('items');

        if (!category) {
            return res.status(404).json({ error: 'ไม่พบกลุ่มหวย' });
        }

        // จัดเรียงรายการหวยตามเวลาปิด (จากน้อยไปมาก)
        const lotteries = category.items
            .filter(item => item) // กรองเฉพาะที่มีข้อมูลหวย
            .map(item => item.toObject())
            .sort((a, b) => {
                const timeA = a.timeclose || a.closeTime || '23:59';
                const timeB = b.timeclose || b.closeTime || '23:59';
                return timeA.localeCompare(timeB);
            });

        res.json({
            category: {
                _id: category._id,
                name: category.name,
                sortOrder: category.sortOrder
            },
            lotteries: lotteries
        });
    } catch (error) {
        console.error('Error fetching lotteries by category:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูลหวย' });
    }
});

// API สำหรับดึงข้อมูลหวยรายการเดียว
router.get('/api/lottery/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const lottery = await Lottery.findById(id);

        if (!lottery) {
            return res.status(404).json({ error: 'ไม่พบข้อมูลหวย' });
        }

        res.json(lottery);
    } catch (error) {
        console.error('Error fetching lottery:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดในการดึงข้อมูลหวย' });
    }
});

// API สำหรับอัปเดตข้อมูลหวย
router.put('/api/lottery/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        // เพิ่มข้อมูลการอัปเดต
        updateData.updatedAt = new Date().toISOString();
        updateData.updateBy = req.session.user?.username || 'admin';

        const lottery = await Lottery.findByIdAndUpdate(id, updateData, {
            new: true,
            runValidators: true
        });

        if (!lottery) {
            return res.status(404).json({ error: 'ไม่พบข้อมูลหวย' });
        }

        res.json({
            success: true,
            message: 'อัปเดตข้อมูลหวยเรียบร้อยแล้ว',
            lottery: lottery
        });
    } catch (error) {
        console.error('Error updating lottery:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดในการอัปเดตข้อมูลหวย' });
    }
});

// API สำหรับลบหวย
router.delete('/api/lottery/:id', async (req, res) => {
    try {
        const { id } = req.params;

        const lottery = await Lottery.findByIdAndDelete(id);

        if (!lottery) {
            return res.status(404).json({ error: 'ไม่พบข้อมูลหวย' });
        }

        // ลบหวยออกจากกลุ่มด้วย
        await LotteryCategory.updateMany(
            { "items._id": id },
            { $pull: { items: { _id: id } } }
        );

        res.json({
            success: true,
            message: 'ลบหวยเรียบร้อยแล้ว'
        });
    } catch (error) {
        console.error('Error deleting lottery:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดในการลบหวย' });
    }
});

// API สำหรับสร้างหวยใหม่
router.post('/api/lottery', async (req, res) => {
    try {
        const lotteryData = req.body;

        // เพิ่มข้อมูลการสร้าง
        lotteryData.createdAt = new Date().toISOString();
        lotteryData.updatedAt = new Date().toISOString();
        lotteryData.updateBy = req.session.user?.username || 'admin';

        const lottery = new Lottery(lotteryData);
        await lottery.save();

        res.json({
            success: true,
            message: 'สร้างหวยใหม่เรียบร้อยแล้ว',
            lottery: lottery
        });
    } catch (error) {
        console.error('Error creating lottery:', error);
        res.status(500).json({ error: 'เกิดข้อผิดพลาดในการสร้างหวยใหม่' });
    }
});

module.exports = router;
