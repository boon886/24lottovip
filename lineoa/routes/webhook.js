const express = require('express');
const line = require('@line/bot-sdk');
const config = require('../config');
const { handleEvent } = require('../handlers/eventHandler');

const router = express.Router();

// Configuration สำหรับ LINE SDK middleware
const lineConfig = {
    channelAccessToken: config.line.channelAccessToken,
    channelSecret: config.line.channelSecret
};

// Test endpoint สำหรับทดสอบโดยไม่ต้องใช้ signature
router.post('/test-webhook', (req, res) => {
    console.log('🧪 Test webhook called with body:', req.body);

    // ตรวจสอบว่า req.body มี events หรือไม่
    if (!req.body || !req.body.events) {
        return res.status(400).json({ error: 'Invalid request body - missing events' });
    }

    Promise
        .all(req.body.events.map(handleEvent))
        .then((result) => res.json(result))
        .catch((err) => {
            console.error('Error handling events:', err);
            res.status(500).json({ error: err.message });
        });
});

// Middleware สำหรับ webhook endpoint - ต้องใช้ raw body
// หมายเหตุ: express.raw() ต้องตั้งค่าใน app level (server.js) ไม่ใช่ router level
router.post('/webhook', line.middleware(lineConfig), (req, res) => {
    Promise
        .all(req.body.events.map(handleEvent))
        .then((result) => res.json(result))
        .catch((err) => {
            console.error('Error handling events:', err);
            res.status(500).end();
        });
});

module.exports = router;

