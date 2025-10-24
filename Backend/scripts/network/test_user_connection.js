const mongoose = require('mongoose');
const connectDB = require('../../config/database');

// เชื่อมต่อฐานข้อมูล
connectDB();

const db = mongoose.connection;


db.once('open', async () => {
    console.log('✅ 2.เชื่อมต่อฐานข้อมูลสำเร็จ');
    
    try {
        // ตรวจสอบว่ามี User model หรือไม่
        const User = require('../../models/User');
        console.log('✅ โหลด User model สำเร็จ');
        
        // ตรวจสอบจำนวน user ทั้งหมด
        const totalUsers = await User.countDocuments();
        console.log(`📊 จำนวน user ทั้งหมด: ${totalUsers}`);
        
        // ตรวจสอบ user ที่ระบุ
        const targetUserId = '67f8882a88a5c1e1a857bdda';
        const user = await User.findById(targetUserId);
        
        if (user) {
            console.log('\n👤 พบ User ที่ระบุ:');
            console.log(`   ID: ${user._id}`);
            console.log(`   Username: ${user.username || 'ไม่มี'}`);
            console.log(`   Name: ${user.name || 'ไม่มี'}`);
            console.log(`   Parent: ${user.parent || 'ไม่มี'}`);
            console.log(`   Type: ${user.type || 'ไม่มี'}`);
            console.log(`   Status: ${user.status || 'ไม่มี'}`);
            console.log(`   Share Rates: ${user.shareRates ? user.shareRates.length : 0} รายการ`);
            
            if (user.shareRates && user.shareRates.length > 0) {
                console.log('\n💰 Share Rates ของ User:');
                user.shareRates.forEach((rate, index) => {
                    console.log(`   ${index + 1}. Lotto ID: ${rate.lottoId}`);
                    console.log(`      Enabled: ${rate.enabled}`);
                    console.log(`      Receive Rate: ${rate.receive_rate || 0}%`);
                    console.log(`      Keep Rate: ${rate.keep_rate || 0}%`);
                    console.log(`      Downline Rate: ${rate.downline_rate || 0}%`);
                });
            }
            
            // ตรวจสอบ upline
            if (user.parent) {
                console.log('\n🔍 ตรวจสอบ Upline...');
                const upline = await User.findById(user.parent);
                if (upline) {
                    console.log(`   Upline ID: ${upline._id}`);
                    console.log(`   Upline Username: ${upline.username || 'ไม่มี'}`);
                    console.log(`   Upline Name: ${upline.name || 'ไม่มี'}`);
                } else {
                    console.log('   ❌ ไม่พบ upline');
                }
            } else {
                console.log('\n❌ User นี้ไม่มี parent (ไม่มี upline)');
            }
            
        } else {
            console.log(`❌ ไม่พบ user ที่มี ID: ${targetUserId}`);
            
            // แสดง user ตัวอย่าง
            const sampleUsers = await User.find().limit(3);
            console.log('\n📋 User ตัวอย่าง:');
            sampleUsers.forEach((sampleUser, index) => {
                console.log(`   ${index + 1}. ID: ${sampleUser._id}`);
                console.log(`      Username: ${sampleUser.username || 'ไม่มี'}`);
                console.log(`      Name: ${sampleUser.name || 'ไม่มี'}`);
            });
        }
        
    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error.message);
    } finally {
        mongoose.connection.close();
        console.log('\n🔚 ปิดการเชื่อมต่อฐานข้อมูล');
    }
}); 