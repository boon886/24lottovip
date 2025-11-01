/**
 * Script สำหรับตรวจสอบโครงสร้าง users ในฐานข้อมูล
 * ดูว่ามี field อะไรบ้าง
 */

require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/database');

async function checkUserSchema() {
    try {
        // เชื่อมต่อฐานข้อมูล
        await connectDB();
        console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ\n');

        const db = mongoose.connection.db;
        const usersCollection = db.collection('users');

        // นับจำนวน documents
        const count = await usersCollection.countDocuments();
        console.log(`📊 จำนวน users ทั้งหมด: ${count} คน\n`);

        if (count === 0) {
            console.log('❌ ไม่พบ users ในฐานข้อมูล');
            await mongoose.connection.close();
            return;
        }

        // ดึงตัวอย่าง users (5 รายการแรก)
        const sampleUsers = await usersCollection.find({}).limit(5).toArray();

        console.log('🔍 ตัวอย่างโครงสร้าง users:\n');
        
        sampleUsers.forEach((user, index) => {
            console.log(`${index + 1}. User Document:`);
            console.log(`   _id: ${user._id}`);
            
            // แสดง fields ทั้งหมด
            const fields = Object.keys(user);
            console.log(`   Fields (${fields.length}):`, fields.join(', '));
            
            // แสดง field ที่สำคัญ
            if (user.username) console.log(`   username: ${user.username}`);
            if (user.password) {
                console.log(`   password: ${user.password} (length: ${user.password.length})`);
            } else {
                console.log(`   password: (ไม่มี field นี้)`);
            }
            if (user.type) console.log(`   type: ${user.type}`);
            if (user.status) console.log(`   status: ${user.status}`);
            
            console.log('');
        });

        // ตรวจสอบว่า field password มีอยู่หรือไม่
        console.log('='.repeat(80));
        console.log('\n🔍 ตรวจสอบ field password:\n');

        // ตรวจสอบด้วย aggregation
        const usersWithPassword = await usersCollection.countDocuments({
            password: { $exists: true }
        });

        const usersWithPasswordNotNull = await usersCollection.countDocuments({
            password: { $exists: true, $ne: null, $ne: '' }
        });

        console.log(`   Users ที่มี field password: ${usersWithPassword} คน`);
        console.log(`   Users ที่มี password ไม่เป็น null/empty: ${usersWithPasswordNotNull} คน`);

        // ดูตัวอย่าง password format
        if (usersWithPasswordNotNull > 0) {
            const userWithPassword = await usersCollection.findOne({
                password: { $exists: true, $ne: null, $ne: '' }
            });

            console.log('\n📋 ตัวอย่าง password format:');
            console.log(`   Username: ${userWithPassword.username}`);
            console.log(`   Password value: ${userWithPassword.password}`);
            console.log(`   Password type: ${typeof userWithPassword.password}`);
            console.log(`   Password length: ${userWithPassword.password?.length || 0}`);

            // ตรวจสอบว่าเป็น hash หรือ plaintext
            const passwordStr = String(userWithPassword.password);
            
            // bcrypt pattern
            if (/^\$2[ayb]\$\d{2}\$/.test(passwordStr)) {
                console.log(`   Format: BCRYPT HASH`);
            } else if (/^[a-f0-9]{32}$/i.test(passwordStr)) {
                console.log(`   Format: MD5 HASH`);
            } else if (/^[a-f0-9]{40}$/i.test(passwordStr)) {
                console.log(`   Format: SHA1 HASH`);
            } else if (/^[a-f0-9]{64}$/i.test(passwordStr)) {
                console.log(`   Format: SHA256 HASH`);
            } else {
                console.log(`   Format: PLAINTEXT (รหัสผ่านธรรมดา)`);
            }
        } else {
            console.log('\n⚠️  ไม่พบ users ที่มี password');
        }

        // ตรวจสอบ User model schema
        console.log('\n' + '='.repeat(80));
        console.log('\n📋 ตรวจสอบ User Model Schema:\n');
        
        const UserModel = require('../models/User');
        console.log('   Schema paths:', Object.keys(UserModel.schema.paths).join(', '));
        
        if (!UserModel.schema.paths.password) {
            console.log('   ⚠️  ไม่พบ field "password" ใน User Model Schema');
            console.log('   แต่ฐานข้อมูลอาจมี field นี้อยู่ (Mongoose จะไม่ reject unknown fields)');
        } else {
            console.log('   ✅ พบ field "password" ใน Schema');
        }

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error.message);
        console.error(error.stack);
    } finally {
        await mongoose.connection.close();
        console.log('\n✅ ปิดการเชื่อมต่อฐานข้อมูลแล้ว');
        process.exit(0);
    }
}

checkUserSchema();

