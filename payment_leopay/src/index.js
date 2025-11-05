const express = require('express');
const cors = require('cors');
const { createCustomer } = require('./services/leopayClient');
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

// serve regis page for /regis?uid=...
app.get('/regis', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'public', 'regis.html'));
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


