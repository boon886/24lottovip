/**
 * Script สำหรับสร้าง test user สำหรับทดสอบ login
 * ใช้สำหรับ development/testing เท่านั้น
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const connectDB = require('../config/database');

async function createTestUser() {
    try {
        // เชื่อมต่อฐานข้อมูล
        await connectDB();
        console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ\n');

        // ตรวจสอบว่ามี user อยู่แล้วหรือไม่
        const existingUser = await User.findOne({ username: 'testuser' });

        if (existingUser) {
            console.log('⚠️  พบ user "testuser" อยู่แล้ว:');
            console.log(`   Username: ${existingUser.username}`);
            console.log(`   Password: ${existingUser.password}`);
            console.log(`   Type: ${existingUser.type || 'member'}`);
            console.log(`   ID: ${existingUser._id}`);
            console.log('\n💡 ใช้ข้อมูลนี้สำหรับทดสอบ login');

            // แสดงตัวอย่าง request
            console.log('\n📝 ตัวอย่าง request:');
            console.log('POST https://api.ultra7.uk/api/auth/login');
            console.log('Content-Type: application/json');
            console.log(JSON.stringify({
                username: existingUser.username,
                password: existingUser.password,
                userType: 'member'
            }, null, 2));

            await mongoose.connection.close();
            return;
        }

        // สร้าง test user ใหม่
        console.log('📝 กำลังสร้าง test user...\n');

        const testUser = new User({
            username: 'testuser',
            password: '123456', // เก็บเป็น plaintext ตามที่ authController ใช้
            type: 'member',
            status: 'active',
            name: 'Test User',
            remainCredit: 10000,
            totalCredit: 10000,
            usedCredit: 0
        });

        const savedUser = await testUser.save();

        console.log('✅ สร้าง test user สำเร็จ!\n');
        console.log('📋 ข้อมูลผู้ใช้:');
        console.log(`   Username: ${savedUser.username}`);
        console.log(`   Password: ${savedUser.password}`);
        console.log(`   Type: ${savedUser.type}`);
        console.log(`   Status: ${savedUser.status}`);
        console.log(`   Credit: ${savedUser.remainCredit} / ${savedUser.totalCredit}`);
        console.log(`   ID: ${savedUser._id}\n`);

        console.log('💡 ใช้ข้อมูลนี้สำหรับทดสอบ login:');
        console.log('\n📝 ตัวอย่าง request:');
        console.log('POST https://api.ultra7.uk/api/auth/login');
        console.log('Content-Type: application/json');
        console.log(JSON.stringify({
            username: savedUser.username,
            password: savedUser.password,
            userType: 'member'
        }, null, 2));

        // สร้าง admin user ด้วย (ถ้าต้องการ)
        const existingAdmin = await User.findOne({ username: 'testadmin' });
        if (!existingAdmin) {
            const testAdmin = new User({
                username: 'testadmin',
                password: 'admin123',
                type: 'admin',
                status: 'active',
                name: 'Test Admin',
                remainCredit: 100000,
                totalCredit: 100000,
                usedCredit: 0
            });

            await testAdmin.save();
            console.log('\n✅ สร้าง test admin user สำเร็จ:');
            console.log(`   Username: ${testAdmin.username}`);
            console.log(`   Password: ${testAdmin.password}`);
        }

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error.message);
        console.error(error.stack);
    } finally {
        // ปิดการเชื่อมต่อฐานข้อมูล
        await mongoose.connection.close();
        console.log('\n✅ ปิดการเชื่อมต่อฐานข้อมูลแล้ว');
        process.exit(0);
    }
}

// เรียกใช้งานฟังก์ชัน
createTestUser();

