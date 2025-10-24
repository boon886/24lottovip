const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

// Callback endpoint สำหรับผู้ให้บริการยิงเข้ามา
router.post('/callback', paymentController.callback);

// Internal test endpoints
router.get('/balance', paymentController.getBalance);
router.post('/payin', (req, res, next) => {
    console.log('🚀 Payment payin endpoint hit');
    console.log('📝 Request body:', JSON.stringify(req.body, null, 2));
    console.log('🌐 Origin:', req.headers.origin);
    console.log('📡 User-Agent:', req.headers['user-agent']);
    next();
}, paymentController.createPayin);
router.post('/payout', paymentController.createPayout);
router.post('/transactions', paymentController.getTransactions);

// สถานะธุรกรรมในระบบเรา (ให้ Frontend โพลดูได้)
router.get('/status/:reference', async (req, res) => {
    try {
        const PaymentTransaction = require('../models/PaymentTransaction');
        const trx = await PaymentTransaction.findOne({ reference: req.params.reference });
        if (!trx) return res.status(404).json({ message: 'not found' });
        return res.json({
            status: true,
            data: {
                reference: trx.reference,
                status: trx.status,
                amount: trx.amount,
                qrcode: trx.qrcode,
                expiresAt: trx.expiresAt,
                transactionId: trx.transactionId
            }
        });
    } catch (err) {
        console.error('status lookup error:', err.message);
        res.status(500).json({ status: false, message: 'internal error' });
    }
});

module.exports = router;


