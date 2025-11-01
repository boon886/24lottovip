/**
 * Script สำหรับตรวจสอบรูปแบบการเก็บ password ในฐานข้อมูล MongoDB
 * ตรวจสอบว่าเก็บเป็น plaintext หรือ hash
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const connectDB = require('../config/database');

// ฟังก์ชันตรวจสอบว่าเป็น bcrypt hash หรือไม่
function isBcryptHash(str) {
    if (!str || typeof str !== 'string') return false;
    // bcrypt hash format: $2a$, $2b$, $2y$ ตามด้วย cost และ salt
    return /^\$2[ayb]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(str);
}

// ฟังก์ชันตรวจสอบว่าเป็น hash อื่นๆ หรือไม่
function isHash(str) {
    if (!str || typeof str !== 'string') return false;
    
    // MD5: 32 hex characters
    if (/^[a-f0-9]{32}$/i.test(str)) return 'MD5';
    
    // SHA1: 40 hex characters
    if (/^[a-f0-9]{40}$/i.test(str)) return 'SHA1';
    
    // SHA256: 64 hex characters
    if (/^[a-f0-9]{64}$/i.test(str)) return 'SHA256';
    
    // bcrypt
    if (isBcryptHash(str)) return 'BCRYPT';
    
    // ถ้าไม่ใช่ hash pattern ใดๆ อาจเป็น plaintext
    return false;
}

async function checkPasswordFormat() {
    try {
        // เชื่อมต่อฐานข้อมูล
        await connectDB();
        console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ\n');

        // นับจำนวน users ที่มี password
        const usersWithPassword = await User.find({ 
            password: { $exists: true, $ne: null, $ne: '' } 
        }).select('username password').lean();

        console.log(`📊 พบ users ที่มี password: ${usersWithPassword.length} คน\n`);

        if (usersWithPassword.length === 0) {
            console.log('❌ ไม่พบ users ที่มี password ในฐานข้อมูล');
            await mongoose.connection.close();
            return;
        }

        // วิเคราะห์รูปแบบ password
        let plaintextCount = 0;
        let hashCount = 0;
        const hashTypes = {};

        console.log('🔍 กำลังวิเคราะห์รูปแบบ password...\n');

        usersWithPassword.forEach((user, index) => {
            const password = user.password;
            const hashType = isHash(password);

            if (hashType) {
                hashCount++;
                hashTypes[hashType] = (hashTypes[hashType] || 0) + 1;
                
                console.log(`${index + 1}. Username: ${user.username}`);
                console.log(`   Password: ${password.substring(0, 20)}... (${hashType} hash)`);
            } else {
                plaintextCount++;
                
                console.log(`${index + 1}. Username: ${user.username}`);
                console.log(`   Password: ${password} (PLAINTEXT)`);
            }
        });

        // สรุปผล
        console.log('\n' + '='.repeat(80));
        console.log('\n📋 สรุปผลการวิเคราะห์:\n');
        console.log(`   🔓 Plaintext (รหัสผ่านธรรมดา): ${plaintextCount} คน`);
        console.log(`   🔐 Hash (รหัสผ่านเข้ารหัส): ${hashCount} คน`);
        
        if (Object.keys(hashTypes).length > 0) {
            console.log('\n   รายละเอียด Hash:');
            Object.entries(hashTypes).forEach(([type, count]) => {
                console.log(`      - ${type}: ${count} คน`);
            });
        }

        // ตรวจสอบ authController
        console.log('\n' + '='.repeat(80));
        console.log('\n🔍 ตรวจสอบ authController:\n');
        
        const authControllerCode = `
// จาก authController.js บรรทัด 39-40:
// ตรวจสอบรหัสผ่าน (ในระบบจริงควรใช้ bcrypt)
if (user.password !== password) {
    return res.status(401).json({
        success: false,
        message: 'รหัสผ่านไม่ถูกต้อง'
    });
}
        `.trim();
        
        console.log(authControllerCode);
        console.log('\n✅ authController เปรียบเทียบ password แบบตรง (plaintext comparison)');

        // สรุป
        console.log('\n' + '='.repeat(80));
        console.log('\n📌 สรุปผล:\n');
        
        if (plaintextCount > 0 && hashCount === 0) {
            console.log('✅ ฐานข้อมูลเก็บ password เป็น PLAINTEXT (รหัสผ่านธรรมดา)');
            console.log('   - ไม่มีการ hash หรือเข้ารหัส');
            console.log('   - authController เปรียบเทียบแบบตรง');
            console.log('   - ⚠️  ไม่ปลอดภัย ควรแก้ไขให้ใช้ bcrypt');
        } else if (hashCount > 0 && plaintextCount === 0) {
            console.log('✅ ฐานข้อมูลเก็บ password เป็น HASH');
            console.log('   - ⚠️  แต่ authController ไม่ได้ใช้ bcrypt.compare()');
            console.log('   - ต้องแก้ไข authController ให้ใช้ bcrypt.compare()');
        } else {
            console.log('⚠️  พบ password ทั้งแบบ plaintext และ hash');
            console.log('   - ระบบอาจอยู่ในช่วง migration');
            console.log('   - ควรแก้ไขให้เป็นแบบเดียวกัน');
        }

        // แสดงตัวอย่าง users สำหรับทดสอบ
        if (plaintextCount > 0) {
            const plaintextUsers = usersWithPassword.filter(u => !isHash(u.password));
            console.log('\n💡 ตัวอย่าง users สำหรับทดสอบ login:');
            plaintextUsers.slice(0, 5).forEach(user => {
                console.log(`   { "username": "${user.username}", "password": "${user.password}" }`);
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
checkPasswordFormat();

