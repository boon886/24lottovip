/**
 * Script สำหรับค้นหาและแสดงรายชื่อ users พร้อมรหัสผ่าน
 * ใช้สำหรับทดสอบการ login
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const connectDB = require('../config/database');

async function findUsers() {
    try {
        // เชื่อมต่อฐานข้อมูล
        await connectDB();
        console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ\n');

        // นับจำนวน users ทั้งหมด
        const totalUsers = await User.countDocuments();
        console.log(`📊 จำนวน users ทั้งหมด: ${totalUsers} คน\n`);

        if (totalUsers === 0) {
            console.log('❌ ไม่พบผู้ใช้ในระบบ');
            return;
        }

        // แสดงสถิติตาม type
        const usersByType = await User.aggregate([
            {
                $group: {
                    _id: '$type',
                    count: { $sum: 1 }
                }
            }
        ]);

        console.log('📈 สถิติตามประเภทผู้ใช้:');
        usersByType.forEach(stat => {
            console.log(`   ${stat._id || 'ไม่มี type'}: ${stat.count} คน`);
        });
        console.log('');

        // แสดง users ทั้งหมด (แสดง username และ password สำหรับการทดสอบ)
        console.log('👥 รายชื่อผู้ใช้ทั้งหมด:\n');
        console.log('='.repeat(80));

        const users = await User.find({})
            .select('username password type status remainCredit totalCredit')
            .lean()
            .limit(50); // จำกัด 50 รายการแรก

        users.forEach((user, index) => {
            console.log(`\n${index + 1}. Username: ${user.username || '(ไม่มี)'}`);
            console.log(`   Password: ${user.password || '(ไม่มีรหัสผ่าน)'}`);
            console.log(`   Type: ${user.type || '(ไม่มี type)'}`);
            console.log(`   Status: ${user.status || '(ไม่มี status)'}`);
            console.log(`   Credit: ${user.remainCredit || 0} / ${user.totalCredit || 0}`);
            console.log(`   ID: ${user._id}`);
        });

        if (totalUsers > 50) {
            console.log(`\n⚠️  แสดงเพียง 50 รายการแรก จากทั้งหมด ${totalUsers} รายการ`);
        }

        // แสดง users ที่เป็น member (สำหรับ login ผ่าน API)
        console.log('\n' + '='.repeat(80));
        console.log('\n🔑 ผู้ใช้ที่สามารถ login ได้ (Member):\n');
        
        const memberUsers = await User.find({ 
            type: 'member',
            username: { $exists: true, $ne: null, $ne: '' },
            password: { $exists: true, $ne: null, $ne: '' }
        })
        .select('username password')
        .lean()
        .limit(10);

        if (memberUsers.length > 0) {
            memberUsers.forEach((user, index) => {
                console.log(`${index + 1}. Username: ${user.username}`);
                console.log(`   Password: ${user.password}`);
            });
            console.log('\n💡 ใช้ข้อมูลเหล่านี้สำหรับทดสอบ login:');
            console.log('   {');
            console.log(`     "username": "${memberUsers[0].username}",`);
            console.log(`     "password": "${memberUsers[0].password}",`);
            console.log('     "userType": "member"');
            console.log('   }');
        } else {
            console.log('❌ ไม่พบ member users ที่มี username และ password');
        }

        // แสดงตัวอย่าง users อื่นๆ
        console.log('\n' + '='.repeat(80));
        console.log('\n👤 ตัวอย่างผู้ใช้ประเภทอื่นๆ:\n');

        const adminUsers = await User.find({ type: 'admin' })
            .select('username password type')
            .lean()
            .limit(3);

        if (adminUsers.length > 0) {
            console.log('👑 Admin users:');
            adminUsers.forEach((user, index) => {
                console.log(`   ${index + 1}. ${user.username} (password: ${user.password || 'ไม่มี'})`);
            });
        }

        const agentUsers = await User.find({ type: 'agent' })
            .select('username password type')
            .lean()
            .limit(3);

        if (agentUsers.length > 0) {
            console.log('\n🏢 Agent users:');
            agentUsers.forEach((user, index) => {
                console.log(`   ${index + 1}. ${user.username} (password: ${user.password || 'ไม่มี'})`);
            });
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
findUsers();

