const express = require('express');
const { generatePromptPayQRCodeBuffer } = require('../utils/promptpay');

const router = express.Router();

/**
 * GET /api/qrcode/promptpay
 * Query params: phoneNumber, amount, bankCode, accountType
 * สร้างและแสดง QR Code PromptPay หรือบัญชีธนาคาร
 * accountType: 'auto' (default), 'promptpay', 'bank'
 */
router.get('/promptpay', async (req, res) => {
    try {
        const { phoneNumber, amount, bankCode, accountType } = req.query;

        if (!phoneNumber) {
            return res.status(400).json({
                success: false,
                error: 'ต้องระบุ phoneNumber หรือ accountNumber'
            });
        }

        const amountNum = amount ? parseFloat(amount) : null;
        const bankCodeValue = bankCode || null;
        const accountTypeValue = accountType || 'auto';

        console.log(`📱 สร้าง QR Code: ${phoneNumber}, จำนวน: ${amountNum || 'ไม่ระบุ'}, ธนาคาร: ${bankCodeValue || 'ไม่ระบุ'}, ประเภท: ${accountTypeValue}`);

        // สร้าง QR Code Buffer
        const qrCodeBuffer = await generatePromptPayQRCodeBuffer(phoneNumber, amountNum, {
            width: 400,
            bankCode: bankCodeValue,
            accountType: accountTypeValue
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

