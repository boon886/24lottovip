const express = require('express');
const betRoutes = require('./routes/betRoutes');

// สร้าง Express app สำหรับทดสอบ
const app = express();
app.use(express.json());

// ใช้ betRoutes
app.use('/api/bets', betRoutes);

console.log('✅ Import betRoutes สำเร็จ');
console.log('📋 Routes ที่มีใน betRoutes:');

// ตรวจสอบ routes ที่มี
const routes = betRoutes.stack || [];
routes.forEach((route, index) => {
    if (route.route) {
        const methods = Object.keys(route.route.methods);
        const path = route.route.path;
        console.log(`${index + 1}. ${methods.join('|').toUpperCase()} ${path}`);
    }
});

console.log('\n✅ ทดสอบสำเร็จ - betRoutes พร้อมใช้งาน');
console.log('🚀 App สามารถเริ่มต้นได้ปกติ'); 