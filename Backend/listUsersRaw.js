const mongoose = require('mongoose');
const connectDB = require('./config/database');

async function listUsersRaw() {
    try {
        // เชื่อมต่อกับฐานข้อมูล
        await connectDB();
        console.log('เชื่อมต่อฐานข้อมูลสำเร็จ');

        // ใช้ raw MongoDB queries ผ่าน mongoose connection
        const db = mongoose.connection.db;
        const usersCollection = db.collection('users');

        // ตรวจสอบว่า collection users มีอยู่หรือไม่
        const collections = await db.listCollections({ name: 'users' }).toArray();

        if (collections.length === 0) {
            console.log('ไม่พบ collection "users" ในฐานข้อมูล');

            // แสดง collections ที่มีอยู่ทั้งหมด
            const allCollections = await db.listCollections().toArray();
            console.log('\nCollections ที่มีในฐานข้อมูล:');
            allCollections.forEach(col => {
                console.log(`- ${col.name}`);
            });

            return;
        }

        // นับจำนวน documents ใน collection users
        const userCount = await usersCollection.countDocuments();
        console.log(`\n=== รายชื่อผู้ใช้ในระบบ ===`);
        console.log(`จำนวนผู้ใช้ทั้งหมด: ${userCount} คน\n`);

        if (userCount === 0) {
            console.log('ไม่พบผู้ใช้ใน collection users');
            return;
        }

        // ดึงข้อมูลผู้ใช้ทั้งหมด
        const users = await usersCollection.find({}).toArray();

        users.forEach((user, index) => {
            console.log(`${index + 1}. ID: ${user._id}`);

            // แสดงข้อมูลทั้งหมดในแต่ละ document
            Object.keys(user).forEach(key => {
                if (key !== '_id') {
                    const value = user[key];
                    if (typeof value === 'object' && value !== null) {
                        console.log(`   ${key}: ${JSON.stringify(value)}`);
                    } else {
                        console.log(`   ${key}: ${value}`);
                    }
                }
            });
            console.log('---');
        });

        // แสดง statistics เบื้องต้น
        console.log('\n=== สถิติเบื้องต้น ===');

        // ดูว่ามี fields อะไรบ้างใน collection
        const sampleUser = users[0];
        if (sampleUser) {
            console.log('Fields ที่พบใน collection:');
            Object.keys(sampleUser).forEach(key => {
                console.log(`- ${key}`);
            });
        }

    } catch (error) {
        console.error('เกิดข้อผิดพลาด:', error.message);
    } finally {
        // ปิดการเชื่อมต่อฐานข้อมูล
        await mongoose.connection.close();
        console.log('\nปิดการเชื่อมต่อฐานข้อมูลแล้ว');
    }
}

// เรียกใช้งานฟังก์ชัน
listUsersRaw();