/**
 * Script to check current interval values in lottos collection
 * Usage: node Backend/scripts/check_intervals.js
 */

const mongoose = require('mongoose');
require('dotenv').config();

// Import Lotto model
const Lotto = require('../models/Lottery');

async function checkIntervals() {
    try {
        console.log('🔍 Checking current interval values...');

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

        // ดึงข้อมูลทั้งหมด
        const allLottos = await Lotto.find({});
        console.log(`📊 Total lotteries: ${allLottos.length}`);

        // สรุปข้อมูล interval
        const intervalSummary = {};
        const intervalDetails = {};

        allLottos.forEach(lotto => {
            const interval = lotto.interval || 'null';
            const name = lotto.name[0]?.th || 'Unknown';

            // นับจำนวน
            intervalSummary[interval] = (intervalSummary[interval] || 0) + 1;

            // เก็บรายละเอียด
            if (!intervalDetails[interval]) {
                intervalDetails[interval] = [];
            }
            intervalDetails[interval].push({
                id: lotto._id,
                name: name
            });
        });

        // แสดงสรุป
        console.log('\n📋 Interval Summary:');
        Object.keys(intervalSummary).sort().forEach(interval => {
            console.log(`   "${interval}": ${intervalSummary[interval]} lotteries`);
        });

        // แสดงรายละเอียด
        console.log('\n📄 Detailed Breakdown:');
        Object.keys(intervalDetails).sort().forEach(interval => {
            console.log(`\n🎯 Interval: "${interval}" (${intervalDetails[interval].length} lotteries)`);
            intervalDetails[interval].forEach((item, index) => {
                console.log(`   ${index + 1}. ${item.name} (ID: ${item.id})`);
            });
        });

        // ตรวจสอบปัญหา
        console.log('\n⚠️  Potential Issues:');
        let hasIssues = false;

        if (intervalSummary['daily'] || intervalSummary['daily+1']) {
            console.log(`   - Found "daily" intervals that should be "dialy"`);
            if (intervalSummary['daily']) console.log(`     * "daily": ${intervalSummary['daily']} lotteries`);
            if (intervalSummary['daily+1']) console.log(`     * "daily+1": ${intervalSummary['daily+1']} lotteries`);
            hasIssues = true;
        }

        const emptyIntervals = intervalSummary['null'] || intervalSummary[''] || intervalSummary[undefined];
        if (emptyIntervals) {
            console.log(`   - Found ${emptyIntervals} lotteries with empty/null intervals`);
            hasIssues = true;
        }

        if (!hasIssues) {
            console.log('   ✅ No issues found!');
        }

        // แนะนำการแก้ไข
        if (intervalSummary['daily'] || intervalSummary['daily+1']) {
            console.log('\n💡 Recommendation:');
            console.log('   Run fix script: node Backend/scripts/fix_all_intervals.js');
        }

    } catch (error) {
        console.error('❌ Error checking intervals:', error);
    } finally {
        // ปิดการเชื่อมต่อฐานข้อมูล
        await mongoose.connection.close();
        console.log('\n🔌 Database connection closed');
    }
}

// เรียกใช้ script
if (require.main === module) {
    checkIntervals();
}

module.exports = checkIntervals;
