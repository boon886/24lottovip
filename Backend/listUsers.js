const mongoose = require('mongoose');
const connectDB = require('./config/database');

// สร้าง Schema สำหรับ Users (ถ้าต้องการ)
const userSchema = new mongoose.Schema({
    // เพิ่ม fields ตามต้องการ เช่น
    name: String,
    email: String,
    username: String,
    payRates: mongoose.Schema.Types.Mixed,  // รองรับข้อมูล payRates
    shareRates: mongoose.Schema.Types.Mixed, // รองรับข้อมูล shareRates
    // เพิ่ม fields อื่นๆ ตามโครงสร้างของ collection users
}, {
    collection: 'users',  // ระบุชื่อ collection ชัดเจน
    strict: false         // อนุญาตให้มี fields อื่นๆ ที่ไม่ได้กำหนดใน schema
});

const User = mongoose.model('User', userSchema);

async function updateUsersData() {
    try {
        // เชื่อมต่อกับฐานข้อมูล
        await connectDB();
        console.log('เชื่อมต่อฐานข้อมูลสำเร็จ');

        // ค้นหา user ที่มี _id = 67cbea3b88a5c1e1a83a671f
        const sourceUserId = '67cbea3b88a5c1e1a83a671f';
        const excludeUserId = '679732153f9766b88b3aaaab';

        console.log(`\n=== ค้นหาข้อมูลจาก User ID: ${sourceUserId} ===`);

        const sourceUser = await User.findById(sourceUserId);

        if (!sourceUser) {
            console.log(`ไม่พบ user ที่มี ID: ${sourceUserId}`);
            return;
        }

        console.log('พบข้อมูล source user:');
        console.log(`- ID: ${sourceUser._id}`);
        if (sourceUser.name) console.log(`- ชื่อ: ${sourceUser.name}`);
        if (sourceUser.username) console.log(`- Username: ${sourceUser.username}`);

        // ตรวจสอบว่ามี payRates และ shareRates หรือไม่
        if (!sourceUser.payRates && !sourceUser.shareRates) {
            console.log('ไม่พบข้อมูล payRates หรือ shareRates ใน source user');
            return;
        }

        console.log('\nข้อมูลที่จะนำไปอัปเดท:');
        if (sourceUser.payRates) {
            console.log(`- payRates: ${JSON.stringify(sourceUser.payRates)}`);
        }
        if (sourceUser.shareRates) {
            console.log(`- shareRates: ${JSON.stringify(sourceUser.shareRates)}`);
        }

        // สร้าง update object
        const updateData = {};
        if (sourceUser.payRates) updateData.payRates = sourceUser.payRates;
        if (sourceUser.shareRates) updateData.shareRates = sourceUser.shareRates;

        // อัปเดท users ทุกคน ยกเว้น excludeUserId
        console.log(`\n=== อัปเดทข้อมูลสมาชิกทั้งหมด (ยกเว้น ID: ${excludeUserId}) ===`);

        const updateResult = await User.updateMany(
            {
                _id: {
                    $ne: new mongoose.Types.ObjectId(excludeUserId)
                }
            },
            { $set: updateData }
        );

        console.log(`จำนวนผู้ใช้ที่ได้รับการอัปเดท: ${updateResult.modifiedCount} คน`);
        console.log(`จำนวนผู้ใช้ที่ตรงกับเงื่อนไข: ${updateResult.matchedCount} คน`);

        // แสดงรายชื่อผู้ใช้ที่ได้รับการอัปเดท
        console.log('\n=== รายชื่อผู้ใช้ที่ได้รับการอัปเดท ===');
        const updatedUsers = await User.find({
            _id: { $ne: new mongoose.Types.ObjectId(excludeUserId) }
        }).select('_id name username email payRates shareRates');

        updatedUsers.forEach((user, index) => {
            console.log(`${index + 1}. ID: ${user._id}`);
            if (user.name) console.log(`   ชื่อ: ${user.name}`);
            if (user.username) console.log(`   Username: ${user.username}`);
            if (user.email) console.log(`   Email: ${user.email}`);
            if (user.payRates) console.log(`   payRates: ${JSON.stringify(user.payRates)}`);
            if (user.shareRates) console.log(`   shareRates: ${JSON.stringify(user.shareRates)}`);
            console.log('---');
        });

    } catch (error) {
        console.error('เกิดข้อผิดพลาด:', error.message);
        console.error('Stack trace:', error.stack);
    } finally {
        // ปิดการเชื่อมต่อฐานข้อมูล
        await mongoose.connection.close();
        console.log('\nปิดการเชื่อมต่อฐานข้อมูลแล้ว');
    }
}

// เรียกใช้งานฟังก์ชัน
updateUsersData();