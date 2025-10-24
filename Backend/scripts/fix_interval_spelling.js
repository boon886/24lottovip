/**
 * Script to fix interval spelling from "daily" to "dialy" in lottos collection
 * Usage: node Backend/scripts/fix_interval_spelling.js
 */

const mongoose = require('mongoose');
require('dotenv').config();

// Import Lotto model
const Lotto = require('../models/Lottery');

async function fixIntervalSpelling() {
    try {
        console.log('🔄 Starting interval spelling fix...');

        // เชื่อมต่อฐานข้อมูล
        await mongoose.connect(
            process.env.MONGODB_URI || "mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017",
            {
                dbName: 'mglotto',
                useNewUrlParser: true,
                useUnifiedTopology: true
            }
        );

        console.log('✅ Connected to MongoDB');

        // ค้นหาข้อมูลที่มี interval = "daily"
        const dailyLottos = await Lotto.find({ interval: "daily" });
        console.log(`📊 Found ${dailyLottos.length} lotteries with "daily" interval`);

        if (dailyLottos.length === 0) {
            console.log('ℹ️  No lotteries found with "daily" interval');
            return;
        }

        // แสดงรายการก่อนแก้ไข
        console.log('\n📋 Lotteries to be updated:');
        dailyLottos.forEach((lotto, index) => {
            console.log(`${index + 1}. ${lotto.name[0]?.th || 'Unknown'} (ID: ${lotto._id}) - interval: "${lotto.interval}"`);
        });

        // อัปเดตข้อมูล
        console.log('\n🔧 Updating intervals from "daily" to "dialy"...');

        const updateResult = await Lotto.updateMany(
            { interval: "daily" },
            {
                $set: {
                    interval: "dialy",
                    updatedAt: new Date().toISOString(),
                    updateBy: "fix_script"
                }
            }
        );

        console.log(`✅ Update completed!`);
        console.log(`   - Matched: ${updateResult.matchedCount} documents`);
        console.log(`   - Modified: ${updateResult.modifiedCount} documents`);

        // ตรวจสอบผลลัพธ์
        const dialyLottos = await Lotto.find({ interval: "dialy" });
        console.log(`\n✨ Verification: Found ${dialyLottos.length} lotteries with "dialy" interval`);

        // แสดงรายการหลังแก้ไข
        if (dialyLottos.length > 0) {
            console.log('\n📋 Updated lotteries:');
            dialyLottos.forEach((lotto, index) => {
                console.log(`${index + 1}. ${lotto.name[0]?.th || 'Unknown'} (ID: ${lotto._id}) - interval: "${lotto.interval}"`);
            });
        }

        // ตรวจสอบว่ายังมี "daily" เหลืออยู่หรือไม่
        const remainingDaily = await Lotto.find({ interval: "daily" });
        if (remainingDaily.length > 0) {
            console.log(`⚠️  Warning: Still found ${remainingDaily.length} lotteries with "daily" interval`);
        } else {
            console.log('🎉 Success: No more "daily" intervals found!');
        }

    } catch (error) {
        console.error('❌ Error fixing interval spelling:', error);
    } finally {
        // ปิดการเชื่อมต่อฐานข้อมูล
        await mongoose.connection.close();
        console.log('🔌 Database connection closed');
    }
}

// เรียกใช้ script
if (require.main === module) {
    fixIntervalSpelling();
}

module.exports = fixIntervalSpelling;
