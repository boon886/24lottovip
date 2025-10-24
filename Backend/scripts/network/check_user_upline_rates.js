const mongoose = require('mongoose');
const User = require('../../models/User');
require('../../config/database');

const db = mongoose.connection;

// ฟังก์ชันสำหรับดึงข้อมูล upline
async function getUserUpline(userId, lottoId) {
    try {
        const user = await User.findById(userId);
        if (!user) {
            throw new Error(`ไม่พบ user ที่มี ID: ${userId}`);
        }

        console.log(`\n👤 ข้อมูล User หลัก:`);
        console.log(`   ID: ${user._id}`);
        console.log(`   Username: ${user.username || 'ไม่มี'}`);
        console.log(`   Name: ${user.name || 'ไม่มี'}`);
        console.log(`   Parent: ${user.parent || 'ไม่มี'}`);
        console.log(`   Type: ${user.type || 'ไม่มี'}`);
        console.log(`   Status: ${user.status || 'ไม่มี'}`);

        // ตรวจสอบ share_rate ของ user หลัก
        console.log(`\n💰 Share Rate ของ User หลัก:`);
        const userShareRate = user.shareRates?.find(rate => rate.lottoId === lottoId);
        if (userShareRate) {
            console.log(`   Receive Rate: ${userShareRate.receive_rate || 0}%`);
            console.log(`   Keep Rate: ${userShareRate.keep_rate || 0}%`);
            console.log(`   Downline Rate: ${userShareRate.downline_rate || 0}%`);
            console.log(`   Enabled: ${userShareRate.enabled ? '✅ เปิดใช้งาน' : '❌ ปิดใช้งาน'}`);
        } else {
            console.log(`   ❌ ไม่พบ share_rate สำหรับ lotto ID: ${lottoId}`);
        }

        // ดึงข้อมูล upline
        const uplineData = [];
        let currentUserId = user.parent;
        let level = 1;

        while (currentUserId) {
            try {
                const uplineUser = await User.findById(currentUserId);
                if (!uplineUser) {
                    console.log(`\n⚠️ ไม่พบ upline user ที่ ID: ${currentUserId}`);
                    break;
                }

                // ตรวจสอบ share_rate ของ upline
                const uplineShareRate = uplineUser.shareRates?.find(rate => rate.lottoId === lottoId);

                const uplineInfo = {
                    level: level,
                    userId: uplineUser._id,
                    username: uplineUser.username || 'ไม่มี',
                    name: uplineUser.name || 'ไม่มี',
                    type: uplineUser.type || 'ไม่มี',
                    status: uplineUser.status || 'ไม่มี',
                    parent: uplineUser.parent || 'ไม่มี',
                    shareRate: uplineShareRate || null
                };

                uplineData.push(uplineInfo);

                console.log(`\n👥 Upline Level ${level}:`);
                console.log(`   ID: ${uplineUser._id}`);
                console.log(`   Username: ${uplineInfo.username}`);
                console.log(`   Name: ${uplineInfo.name}`);
                console.log(`   Type: ${uplineInfo.type}`);
                console.log(`   Status: ${uplineInfo.status}`);
                console.log(`   Parent: ${uplineInfo.parent}`);

                if (uplineShareRate) {
                    console.log(`   💰 Share Rate:`);
                    console.log(`      Receive Rate: ${uplineShareRate.receive_rate || 0}%`);
                    console.log(`      Keep Rate: ${uplineShareRate.keep_rate || 0}%`);
                    console.log(`      Downline Rate: ${uplineShareRate.downline_rate || 0}%`);
                    console.log(`      Enabled: ${uplineShareRate.enabled ? '✅ เปิดใช้งาน' : '❌ ปิดใช้งาน'}`);
                } else {
                    console.log(`   ❌ ไม่พบ share_rate สำหรับ lotto ID: ${lottoId}`);
                }

                // ไปยัง upline ถัดไป
                currentUserId = uplineUser.parent;
                level++;

                // ป้องกัน infinite loop
                if (level > 10) {
                    console.log(`\n⚠️ หยุดการค้นหา upline เนื่องจากเกิน 10 ระดับ`);
                    break;
                }

            } catch (error) {
                console.log(`\n❌ เกิดข้อผิดพลาดในการดึงข้อมูล upline level ${level}:`, error.message);
                break;
            }
        }

        // สรุปข้อมูล
        console.log(`\n📊 สรุปข้อมูล Upline:`);
        console.log(`   จำนวนระดับ upline: ${uplineData.length}`);
        
        if (uplineData.length > 0) {
            console.log(`\n📋 ตารางสรุป Share Rate:`);
            console.log(`┌─────┬──────────────────────┬──────────────┬──────────────┬──────────────┬──────────────┐`);
            console.log(`│Level│ Username             │ Receive Rate │ Keep Rate    │ Downline Rate│ Enabled      │`);
            console.log(`├─────┼──────────────────────┼──────────────┼──────────────┼──────────────┼──────────────┤`);
            
            uplineData.forEach((upline, index) => {
                const username = (upline.username || 'ไม่มี').padEnd(20);
                const receiveRate = upline.shareRate ? `${upline.shareRate.receive_rate || 0}%`.padEnd(12) : 'ไม่มีข้อมูล'.padEnd(12);
                const keepRate = upline.shareRate ? `${upline.shareRate.keep_rate || 0}%`.padEnd(12) : 'ไม่มีข้อมูล'.padEnd(12);
                const downlineRate = upline.shareRate ? `${upline.shareRate.downline_rate || 0}%`.padEnd(12) : 'ไม่มีข้อมูล'.padEnd(12);
                const enabled = upline.shareRate ? (upline.shareRate.enabled ? '✅ เปิด' : '❌ ปิด').padEnd(12) : 'ไม่มีข้อมูล'.padEnd(12);
                
                console.log(`│ ${upline.level.toString().padEnd(3)} │ ${username} │ ${receiveRate} │ ${keepRate} │ ${downlineRate} │ ${enabled} │`);
            });
            
            console.log(`└─────┴──────────────────────┴──────────────┴──────────────┴──────────────┴──────────────┘`);
        }

        return {
            user: user,
            uplineData: uplineData
        };

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error.message);
        throw error;
    }
}

// ฟังก์ชันหลัก
async function main() {
    const targetUserId = '67f8882a88a5c1e1a857bdda';
    const targetLottoId = '68733245eb405dea36963d5d';

    console.log('🔍 ตรวจสอบ Upline และ Share Rate');
    console.log('=====================================');
    console.log(`Target User ID: ${targetUserId}`);
    console.log(`Target Lotto ID: ${targetLottoId}`);

    try {
        const result = await getUserUpline(targetUserId, targetLottoId);
        
        console.log(`\n✅ ตรวจสอบเสร็จสิ้น`);
        console.log(`   พบ upline จำนวน ${result.uplineData.length} ระดับ`);

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาดในการตรวจสอบ:', error.message);
    } finally {
        mongoose.connection.close();
        console.log('\n🔚 ปิดการเชื่อมต่อฐานข้อมูล');
    }
}

// รันสคริปต์
db.once('open', () => {
    console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ');
    main();
}); 