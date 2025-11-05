const express = require('express');
const cors = require('cors');
const { createCustomer, createDeposit } = require('./services/leopayClient');
require('dotenv').config();
const path = require('path');
const { connectMongo, ping, getDb } = require('./db');


const app = express();

app.use(cors());
app.use(express.json());
// เสิร์ฟไฟล์ในโฟลเดอร์ public
app.use(express.static(path.join(__dirname, '..', 'public')));

// (ไม่บังคับ) เสิร์ฟที่ root ด้วย
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'index.html'));
});

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

// serve payment page for /regis?uid=... (รองรับเส้นทางเดิม)
app.get('/regis', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'payment.html'));
});
// serve payment page for /payment?uid=...
app.get('/payment', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'payment.html'));
});

app.get('/db/health', async (req, res) => {
    try {
        await ping();
        res.json({ ok: 1 });
    } catch (e) {
        res.status(500).json({ ok: 0, error: e.message });
    }
});

// ดึงข้อมูลผู้ใช้แบบย่อ (ตรวจ bank) ด้วย username
app.get('/api/users/by-username', async (req, res) => {
    try {
        const username = req.query.username?.toString().trim();
        if (!username) return res.status(400).json({ error: 'username is required' });

        const db = getDb();
        const user = await db.collection('users').findOne(
            { username },
            { projection: { _id: 0, username: 1, bank: 1 } }
        );
        if (!user) return res.status(404).json({ error: 'user_not_found' });
        res.json({ user });
    } catch (e) {
        res.status(500).json({ error: 'internal_error', message: e.message });
    }
});

// ตรวจสอบการมีอยู่ของผู้ใช้ด้วย username (เช็คจาก MongoDB)
app.get('/api/users/exists', async (req, res) => {
    try {
        const username = req.query.username?.toString().trim();
        if (!username) {
            return res.status(400).json({ error: 'username is required' });
        }

        const db = getDb();
        const user = await db.collection('users').findOne({ username });
        res.json({ exists: Boolean(user) });
    } catch (e) {
        res.status(500).json({ error: e.message });
    }
});

app.get('/env-check', (req, res) => {
    const hasClientId = Boolean(process.env.LEOPAY_CLIENT_ID);
    const hasClientSecret = Boolean(process.env.LEOPAY_CLIENT_SECRET);
    res.json({
        baseUrl: process.env.LEOPAY_BASE_URL || 'https://api.leopay.info',
        hasClientId,
        hasClientSecret
    });
});

app.get('/leopay/customer', async (req, res) => {
    try {

        const payload = {
            bank_uuid: 'b66de91b-ef3b-4a44-9280-f5a915e31124',
            bank_account_number: '0070009724',
            bank_account_name: 'สรรพงศ์ จันทเลิศ',
            bank_account_name_en: 'Sanpong Chanthalert',
            status: 'active',
        }

        console.log("payload--->", payload);
        const data = await createCustomer(payload);
        res.status(201).json(data);
    } catch (err) {
        const status = err.response?.status || 500;
        const body = err.response?.data || { message: err.message };
        res.status(status).json(body);
    }
});

// รับข้อมูลลงทะเบียนจากหน้า regis แล้ว:
// 1) ตรวจความครบถ้วนฟิลด์
// 2) เรียก Payment server เพื่อสร้าง customer
// 3) บันทึกข้อมูลลง users ของ uid นั้น
app.post('/api/register-bank', async (req, res) => {
    try {
        const { uid, bank_uuid, account_name, account_number, phone } = req.body || {};
        if (!uid || !bank_uuid || !account_name || !account_number || !phone) {
            return res.status(400).json({ error: 'missing_required_fields' });
        }

        const db = getDb();
        const usersCol = db.collection('users');

        // ตรวจว่าผู้ใช้มีอยู่ก่อนหรือไม่
        const user = await usersCol.findOne({ username: uid });
        if (!user) {
            return res.status(404).json({ error: 'user_not_found' });
        }

        // เรียกไปยัง leopay เพื่อสร้าง customer
        const payload = {
            bank_uuid,
            bank_account_number: account_number,
            bank_account_name: account_name,
            status: 'active',
        };

        let createCustomerResp;
        try {
            createCustomerResp = await createCustomer(payload);
        } catch (err) {
            const status = err.response?.status || 500;
            return res.status(status).json({ error: 'leopay_error', detail: err.response?.data || err.message });
        }

        // อัปเดต users เก็บข้อมูลบัญชีและผลลัพธ์จาก leopay
        const updateDoc = {
            $set: {
                bank: createCustomerResp?.data || createCustomerResp || {},
                updatedAt: new Date(),
            }
        };
        await usersCol.updateOne({ username: uid }, updateDoc);

        return res.status(200).json({ success: true, data: { leopay: createCustomerResp } });
    } catch (e) {
        return res.status(500).json({ error: 'internal_error', message: e.message });
    }
});

// สร้าง payment_event และเรียกฝากเงิน
app.post('/api/deposit', async (req, res) => {
    try {
        const { uid, amount } = req.body || {};
        const numericAmount = Number.parseFloat(amount);
        if (!uid || !numericAmount || !(numericAmount > 0)) {
            return res.status(400).json({ error: 'invalid_params' });
        }
        // สุ่มเศษทศนิยม 0.01 - 0.39 และบังคับให้จำนวนเงินมีทศนิยมดังกล่าวเสมอ
        const fractionalCents = (Math.floor(Math.random() * 39) + 1) / 100; // 0.01..0.39
        const integerPart = Math.floor(numericAmount);
        const randomizedAmount = Number((integerPart + fractionalCents).toFixed(2));

        const db = getDb();
        const usersCol = db.collection('users');
        const eventsCol = db.collection('payment_event');

        // หา user พร้อม _id และ bank
        const user = await usersCol.findOne({ username: uid });
        if (!user) return res.status(404).json({ error: 'user_not_found' });

        const bank = user.bank || {};
        const customerAccountUuid =
            bank.customer_account_uuid ||
            bank.uuid ||
            bank.providerData?.customer_account_uuid ||
            bank.providerData?.uuid;
        if (!customerAccountUuid) {
            return res.status(400).json({ error: 'missing_customer_account_uuid' });
        }

        // สุ่ม merchant_order_id 10 ตัวอักษร [A-Z0-9]
        const merchantOrderId = Array.from({ length: 10 })
            .map(() => 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[Math.floor(Math.random() * 36)])
            .join('');

        // บันทึกเหตุการณ์เริ่มต้น
        const now = new Date();
        const baseEvent = {
            userId: user._id,
            username: user.username,
            amount: randomizedAmount,
            createdAt: now,
            updatedAt: now,
            merchant_order_id: merchantOrderId,
            status: 'initiated'
        };
        const insertRes = await eventsCol.insertOne(baseEvent);

        // เรียกฝากเงินกับผู้ให้บริการ
        const payload = {
            customer_account_uuid: customerAccountUuid,
            amount: randomizedAmount,
            currency: 'thb',
            payment_method: 'qr',
            callback_url: 'https://payment.ultra7.uk/callback',
            merchant_order_id: merchantOrderId,
        };

        let depositResp;
        try {
            console.log('[deposit] payload ->', payload);
            depositResp = await createDeposit(payload);
        } catch (err) {
            console.error('[deposit] provider error:', err.response?.data || err.message);
            await eventsCol.updateOne(
                { _id: insertRes.insertedId },
                { $set: { updatedAt: new Date(), status: 'provider_error', providerError: err.response?.data || err.message } }
            );
            const status = err.response?.status || 500;
            return res.status(status).json({ error: 'provider_error', detail: err.response?.data || err.message });
        }

        // อัปเดต event ด้วยข้อมูล provider
        const data = depositResp?.data || depositResp || {};
        await eventsCol.updateOne(
            { _id: insertRes.insertedId },
            { $set: { updatedAt: new Date(), status: data.transaction_status || 'initial', providerResponse: depositResp } }
        );

        return res.status(200).json({ success: true, data });
    } catch (e) {
        return res.status(500).json({ error: 'internal_error', message: e.message });
    }
});

// Callback รองรับทั้ง POST/GET
app.post('/callback', async (req, res) => {
    console.log('post callback--->', req.body);
    try {
        const body = req.body || {};
        const merchantOrderId = body?.data?.merchant_order_id || body?.merchant_order_id;
        if (!merchantOrderId) {
            console.error('[callback POST] missing merchant_order_id');
            return res.status(400).json({ error: 'missing_merchant_order_id' });
        }

        const db = getDb();
        const eventsCol = db.collection('payment_event');

        // ค้นหา payment_event จาก merchant_order_id
        const event = await eventsCol.findOne({ merchant_order_id: merchantOrderId });
        if (!event) {
            console.error('[callback POST] payment_event not found:', merchantOrderId);
            return res.status(404).json({ error: 'payment_event_not_found' });
        }

        // ดึง transaction_status จาก callback
        const transactionStatus = body?.data?.transaction_status || body?.transaction_status || 'callback_received';

        // อัปเดต payment_event ด้วยข้อมูล callback และสถานะ
        const updateData = {
            $set: {
                callbackAt: new Date(),
                callbackBody: body,
                transactionStatus: transactionStatus,
                status: transactionStatus, // ใช้ transaction_status เป็นสถานะหลัก
                updatedAt: new Date(),
            }
        };

        // ถ้ามีข้อมูลเพิ่มเติมจาก callback ให้บันทึกไว้
        if (body?.uuid) updateData.$set.providerTransactionUuid = body.uuid;
        if (body?.customer_transfer_amount) updateData.$set.customerTransferAmount = Number(body.customer_transfer_amount);
        if (body?.customer_request_amount) updateData.$set.customerRequestAmount = Number(body.customer_request_amount);

        await eventsCol.updateOne({ merchant_order_id: merchantOrderId }, updateData);

        // ถ้าสถานะเป็น success อาจต้องอัปเดตเครดิตผู้ใช้ (รอการกำหนดเพิ่มเติม)
        if (transactionStatus === 'success') {
            console.log('[callback POST] Transaction success for:', merchantOrderId);
            // TODO: อัปเดตเครดิตผู้ใช้ใน users collection ตาม event.userId
        }

        res.json({ ok: 1 });
    } catch (e) {
        console.error('[callback POST] error:', e);
        res.status(500).json({ error: 'internal_error', message: e.message });
    }
});

app.get('/callback', async (req, res) => {
    console.log('get callback--->', req.query);
    try {
        const q = req.query || {};
        const merchantOrderId = q?.merchant_order_id || q?.['data.merchant_order_id'];
        if (!merchantOrderId) {
            console.error('[callback GET] missing merchant_order_id');
            return res.status(400).json({ error: 'missing_merchant_order_id' });
        }

        const db = getDb();
        const eventsCol = db.collection('payment_event');

        // ค้นหา payment_event จาก merchant_order_id
        const event = await eventsCol.findOne({ merchant_order_id: merchantOrderId });
        if (!event) {
            console.error('[callback GET] payment_event not found:', merchantOrderId);
            return res.status(404).json({ error: 'payment_event_not_found' });
        }

        // ดึง transaction_status จาก query
        const transactionStatus = q?.transaction_status || 'callback_received';

        // อัปเดต payment_event ด้วยข้อมูล callback และสถานะ
        const updateData = {
            $set: {
                callbackAt: new Date(),
                callbackQuery: q,
                transactionStatus: transactionStatus,
                status: transactionStatus,
                updatedAt: new Date(),
            }
        };

        // ถ้ามีข้อมูลเพิ่มเติมจาก query ให้บันทึกไว้
        if (q?.uuid) updateData.$set.providerTransactionUuid = q.uuid;
        if (q?.customer_transfer_amount) updateData.$set.customerTransferAmount = Number(q.customer_transfer_amount);
        if (q?.customer_request_amount) updateData.$set.customerRequestAmount = Number(q.customer_request_amount);

        await eventsCol.updateOne({ merchant_order_id: merchantOrderId }, updateData);

        // ถ้าสถานะเป็น success อาจต้องอัปเดตเครดิตผู้ใช้ (รอการกำหนดเพิ่มเติม)
        if (transactionStatus === 'success') {
            console.log('[callback GET] Transaction success for:', merchantOrderId);
            // TODO: อัปเดตเครดิตผู้ใช้ใน users collection ตาม event.userId
        }

        res.json({ ok: 1 });
    } catch (e) {
        console.error('[callback GET] error:', e);
        res.status(500).json({ error: 'internal_error', message: e.message });
    }
});

const port = process.env.PORT || 3010;

async function start() {
    try {
        await connectMongo();
        app.listen(port, () => {
            console.log(`Server listening on http://localhost:${port}`);
        });
    } catch (e) {
        console.error('Failed to start server:', e);
        process.exit(1);
    }
}

start();


