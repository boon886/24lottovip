const paymentService = require('../services/paymentService');
const PaymentTransaction = require('../models/PaymentTransaction');
const User = require('../models/User');

const paymentController = {
    // POST /api/payment/callback
    callback: async (req, res) => {
        try {
            // รับ payload แล้วตอบ 200 ไวที่สุด
            const payload = req.body || {};

            // คิวงานประมวลผลแบบ async (ที่นี่ทำแบบง่าย: log ไว้ก่อน)
            console.log('[PAYMENT CALLBACK] payload:', JSON.stringify(payload));

            // จัดการ idempotent และอัปเดตเครดิตเมื่อสำเร็จ
            const { transactionId, reference, status, amount } = payload?.data || payload;
            if (reference) {
                const trx = await PaymentTransaction.findOne({ reference });
                if (trx) {
                    if (trx.status === 'success' || trx.status === 'failed') {
                        return res.sendStatus(200);
                    }

                    trx.transactionId = trx.transactionId || transactionId;
                    trx.rawCallback = payload;

                    if (status === 'success') {
                        trx.status = 'success';
                        trx.statusHistory.push({ status: 'success', note: 'callback-confirmed' });

                        if (trx.type === 'deposit') {
                            const user = await User.findById(trx.userId);
                            if (user) {
                                const creditedAmount = trx.netAmount || trx.amount;
                                user.remainCredit = (user.remainCredit || 0) + creditedAmount;
                                user.totalCredit = (user.totalCredit || 0) + creditedAmount;
                                await user.save();
                            }
                            trx.creditedAt = new Date();
                        }
                    } else if (status === 'failed') {
                        trx.status = 'failed';
                        trx.statusHistory.push({ status: 'failed', note: 'callback-failed' });
                    }

                    await trx.save();
                }
            }

            return res.sendStatus(200);
        } catch (err) {
            console.error('payment callback error:', err);
            return res.sendStatus(200); // เพื่อลดการ retry ถ้าด้านเรา fail ชั่วคราว
        }
    },

    // GET /api/payment/balance (internal test)
    getBalance: async (req, res) => {
        try {
            const data = await paymentService.getBalance();
            res.json(data);
        } catch (err) {
            console.error('getBalance error:', err?.response?.data || err.message);
            res.status(502).json({ message: 'payment balance error', detail: err?.response?.data || err.message });
        }
    },

    // POST /api/payment/payin (internal test)
    createPayin: async (req, res) => {
        console.log('💰 PaymentController.createPayin called');
        console.log('📋 Request data:', req.body);
        try {
            const { userId, amount, bankNumber, bankName, bankCode, callbackUrl, reference } = req.body || {};

            const data = await paymentService.createPayin({ amount, bankNumber, bankName, bankCode, callbackUrl, reference });

            const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
            const trx = await PaymentTransaction.create({
                userId,
                type: 'deposit',
                provider: 'bibbyx',
                amount,
                netAmount: amount,
                reference: reference || `DP${Date.now()}`,
                transactionId: data?.data?.transactionId,
                status: data?.data?.status || 'pending',
                qrcode: data?.data?.qrcode,
                bank: data?.data?.bank,
                bankName: data?.data?.bankName,
                bankNumber: data?.data?.bankNumber,
                expiresAt,
                rawCreateRequest: req.body,
                rawCreateResponse: data,
                statusHistory: [{ status: 'pending', note: 'created' }]
            });

            res.json({
                status: true,
                msg: 'success',
                data: {
                    transactionId: trx.transactionId,
                    reference: trx.reference,
                    amount: trx.amount,
                    status: trx.status,
                    qrcode: trx.qrcode,
                    bank: trx.bank,
                    bankName: trx.bankName,
                    bankNumber: trx.bankNumber,
                    expiresAt: trx.expiresAt
                }
            });
        } catch (err) {
            console.error('createPayin error:', err?.response?.data || err.message);
            res.status(502).json({ message: 'payment payin error', detail: err?.response?.data || err.message });
        }
    },

    // POST /api/payment/payout (internal test)
    createPayout: async (req, res) => {
        try {
            const data = await paymentService.createPayout(req.body || {});
            res.json(data);
        } catch (err) {
            console.error('createPayout error:', err?.response?.data || err.message);
            res.status(502).json({ message: 'payment payout error', detail: err?.response?.data || err.message });
        }
    },

    // POST /api/payment/transactions (internal test)
    getTransactions: async (req, res) => {
        try {
            const data = await paymentService.getTransactions(req.body || {});
            res.json(data);
        } catch (err) {
            console.error('getTransactions error:', err?.response?.data || err.message);
            res.status(502).json({ message: 'payment transaction error', detail: err?.response?.data || err.message });
        }
    }
};

module.exports = paymentController;


