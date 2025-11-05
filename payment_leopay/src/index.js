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
            bank_account_name: 'สรรพงศ์  จันทเลิศ',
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


