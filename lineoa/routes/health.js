const express = require('express');
const mongoose = require('mongoose');
const config = require('../config');

const router = express.Router();

// Route สำหรับตรวจสอบสถานะ server
router.get('/', (req, res) => {
    res.send('Ultra7 LINE OA Server is running! 🚀');
});

// Route สำหรับ health check
router.get('/health', (req, res) => {
    const dbStatus = mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected';

    res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        service: 'Ultra7 LINE Official Account',
        database: {
            status: dbStatus,
            name: config.database.name || mongoose.connection.name || 'Not connected'
        }
    });
});

module.exports = router;

