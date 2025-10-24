/**
 * Comprehensive script to fix all interval formats in lottos collection
 * - Changes "daily" to "dialy" 
 * - Changes "daily+1" to "dialy+1"
 * Usage: node Backend/scripts/fix_all_intervals.js
 */

const mongoose = require('mongoose');
require('dotenv').config();

// Import Lotto model
const Lotto = require('../models/Lottery');

async function fixAllIntervals() {
    try {
        console.log('🔄 Starting comprehensive interval fix...');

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

        // ค้นหาข้อมูลที่ต้องแก้ไข
        const allLottos = await Lotto.find({});
        console.log(`📊 Total lotteries found: ${allLottos.length}`);

        // กรองหาที่ต้องแก้ไข
        const toUpdate = allLottos.filter(lotto => {
            if (!lotto.interval) return false;
            return lotto.interval.includes('daily'); // รวมทั้ง "daily" และ "daily+1"
        });

        console.log(`🎯 Found ${toUpdate.length} lotteries that need interval fixing`);

        if (toUpdate.length === 0) {
            console.log('ℹ️  No lotteries found that need fixing');
            return;
        }

        // แสดงรายการก่อนแก้ไข
        console.log('\n📋 Lotteries to be updated:');
        toUpdate.forEach((lotto, index) => {
            console.log(`${index + 1}. ${lotto.name[0]?.th || 'Unknown'} (ID: ${lotto._id})`);
            console.log(`    Current interval: "${lotto.interval}"`);
            console.log(`    New interval: "${lotto.interval.replace('daily', 'dialy')}"`);
        });

        // ยืนยันก่อนดำเนินการ
        console.log('\n⚠️  This will update the intervals. Continue? (Y/n)');

        // อัปเดตข้อมูลทีละรายการ
        console.log('\n🔧 Updating intervals...');
        let successCount = 0;
        let errorCount = 0;

        for (const lotto of toUpdate) {
            try {
                const newInterval = lotto.interval.replace('daily', 'dialy');

                await Lotto.findByIdAndUpdate(lotto._id, {
                    interval: newInterval,
                    updatedAt: new Date().toISOString(),
                    updateBy: "fix_all_intervals_script"
                });

                console.log(`✅ Updated: ${lotto.name[0]?.th || 'Unknown'} - "${lotto.interval}" → "${newInterval}"`);
                successCount++;
            } catch (error) {
                console.error(`❌ Failed to update ${lotto.name[0]?.th || 'Unknown'}: ${error.message}`);
                errorCount++;
            }
        }

        console.log(`\n📊 Update Summary:`);
        console.log(`   ✅ Successfully updated: ${successCount}`);
        console.log(`   ❌ Failed: ${errorCount}`);

        // ตรวจสอบผลลัพธ์
        console.log('\n🔍 Verification:');

        const remainingDaily = await Lotto.find({
            interval: { $regex: /daily/ }
        });

        const dialyCount = await Lotto.countDocuments({
            interval: { $regex: /dialy/ }
        });

        console.log(`   - Lotteries with "dialy": ${dialyCount}`);
        console.log(`   - Remaining "daily": ${remainingDaily.length}`);

        if (remainingDaily.length > 0) {
            console.log('\n⚠️  Still found lotteries with "daily":');
            remainingDaily.forEach((lotto, index) => {
                console.log(`${index + 1}. ${lotto.name[0]?.th || 'Unknown'} - "${lotto.interval}"`);
            });
        } else {
            console.log('\n🎉 Success: All "daily" intervals have been fixed to "dialy"!');
        }

    } catch (error) {
        console.error('❌ Error fixing intervals:', error);
    } finally {
        // ปิดการเชื่อมต่อฐานข้อมูล
        await mongoose.connection.close();
        console.log('\n🔌 Database connection closed');
    }
}

// เรียกใช้ script
if (require.main === module) {
    fixAllIntervals();
}

module.exports = fixAllIntervals;
