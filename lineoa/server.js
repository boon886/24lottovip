const express = require('express');
const config = require('./config');
const { connectDB } = require('./database');
const path = require('path');

// สร้าง Express app
const app = express();

// ตั้งค่า static files สำหรับเก็บรูปภาพ
app.use('/images', express.static(path.join(__dirname, 'public', 'images')));
app.use('/img', express.static(path.join(__dirname, 'public', 'img')));
app.use('/logo', express.static(path.join(__dirname, 'public', 'logo')));

// Middleware สำหรับ parse JSON (เฉพาะสำหรับ test endpoint และ API routes)
app.use('/test-webhook', express.json());
app.use('/api', express.json());

// Middleware สำหรับ webhook endpoint - ต้องใช้ raw body
app.use('/webhook', express.raw({ type: 'application/json' }));

// Import routes
const webhookRoutes = require('./routes/webhook');
const richmenuRoutes = require('./routes/richmenu');
const healthRoutes = require('./routes/health');
const qrcodeRoutes = require('./routes/qrcode');

// ใช้ routes
app.use('/', healthRoutes);
app.use('/', webhookRoutes);
app.use('/api/richmenu', richmenuRoutes);
app.use('/api/qrcode', qrcodeRoutes);

// 404 Handler - ต้องอยู่ท้ายสุดหลังจาก register routes ทั้งหมด
app.use('*', (req, res) => {
    console.log(`❌ Route not found: ${req.method} ${req.originalUrl}`);
    res.status(404).json({
        success: false,
        message: 'API endpoint not found',
        path: req.originalUrl,
        method: req.method,
        availableEndpoints: [
            'GET /',
            'GET /health',
            'GET /api/richmenu/create',
            'POST /api/richmenu/create',
            'GET /api/richmenu/list',
            'GET /api/richmenu/:richMenuId',
            'DELETE /api/richmenu/:richMenuId',
            'POST /api/richmenu/update-bounds',
            'POST /webhook',
            'POST /test-webhook'
        ]
    });
});

// เริ่มต้น server และเชื่อมต่อฐานข้อมูล
async function startServer() {
    try {
        // เชื่อมต่อฐานข้อมูล
        await connectDB();

        // เริ่มต้น server
        const PORT = config.server.port;
        app.listen(PORT, () => {
            console.log(`🚀 Ultra7 LINE OA Server is running on port ${PORT}`);
            console.log(`📱 Webhook URL: http://localhost:${PORT}/webhook`);
            console.log(`🏥 Health Check: http://localhost:${PORT}/health`);
            console.log(`🎨 Rich Menu API: http://localhost:${PORT}/api/richmenu/create`);
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
}

// เริ่มต้นแอพพลิเคชั่น
startServer();
