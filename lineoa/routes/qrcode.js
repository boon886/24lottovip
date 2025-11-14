const express = require('express');
const { generatePromptPayQRCodeBuffer } = require('../utils/promptpay');

const router = express.Router();

/**
 * GET /api/qrcode/promptpay
 * Query params: phoneNumber, amount
 * สร้างและแสดง QR Code PromptPay
 */
router.get('/promptpay', async (req, res) => {
    try {
        const { phoneNumber, amount } = req.query;

        if (!phoneNumber) {
            return res.status(400).json({
                success: false,
                error: 'ต้องระบุ phoneNumber หรือ promptPayId'
            });
        }

        const amountNum = amount ? parseFloat(amount) : null;

        console.log(`📱 สร้าง QR Code PromptPay: ${phoneNumber}, จำนวน: ${amountNum || 'ไม่ระบุ'}`);

        // สร้าง QR Code Buffer
        const qrCodeBuffer = await generatePromptPayQRCodeBuffer(phoneNumber, amountNum, {
            width: 400
        });

        // ส่งกลับเป็น image
        res.set('Content-Type', 'image/png');
        res.set('Cache-Control', 'public, max-age=3600'); // Cache 1 ชั่วโมง
        res.send(qrCodeBuffer);
    } catch (error) {
        console.error('❌ Error generating QR Code:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

module.exports = router;

