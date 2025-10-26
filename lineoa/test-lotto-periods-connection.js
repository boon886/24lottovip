const mongoose = require('mongoose');
const config = require('./config');

// ทดสอบการเชื่อมต่อข้อมูลและตรวจสอบข้อมูล lotto_periods
async function testLottoPeriodsConnection() {
    try {
        console.log('🔍 ทดสอบการเชื่อมต่อข้อมูลและตรวจสอบข้อมูล lotto_periods...');

        // แสดงค่า config
        console.log('\n📋 ค่า config:');
        console.log('Database URL:', config.database.url.replace(/\/\/.*:.*@/, '//***:***@'));
        console.log('Database Name:', config.database.name);

        // เชื่อมต่อฐานข้อมูลโดยไม่ระบุชื่อฐานข้อมูล
        const baseUrl = config.database.url.replace(/\/[^\/]*$/, '/');
        console.log('\n🔗 Base URL:', baseUrl.replace(/\/\/.*:.*@/, '//***:***@'));

        console.log('\n🔄 กำลังเชื่อมต่อฐานข้อมูล...');
        await mongoose.connect(baseUrl);
        console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ');

        // แสดงข้อมูลการเชื่อมต่อ
        console.log('\n📊 ข้อมูลการเชื่อมต่อ:');
        console.log('Connection Name:', mongoose.connection.name);
        console.log('Connection Host:', mongoose.connection.host);
        console.log('Connection Port:', mongoose.connection.port);
        console.log('Connection Ready State:', mongoose.connection.readyState);

        // เปลี่ยนไปใช้ฐานข้อมูล max_lotto
        console.log(`\n🔄 Switching to database: ${config.database.name}`);
        const maxLottoDb = mongoose.connection.useDb(config.database.name);

        console.log('\n📊 ข้อมูลหลังเปลี่ยนฐานข้อมูล:');
        console.log('Target Database Name:', config.database.name);
        console.log('New Connection Database Name:', maxLottoDb.db.databaseName);

        // ตรวจสอบ collections
        console.log('\n📁 ตรวจสอบ collections:');
        const collections = await maxLottoDb.db.listCollections().toArray();
        console.log('Collections ที่มีอยู่:');
        collections.forEach(collection => {
            console.log(`- ${collection.name}`);
        });

        // ตรวจสอบ collection lotto_periods
        console.log('\n📊 ตรวจสอบ collection lotto_periods:');
        const lottoPeriodsCollection = maxLottoDb.db.collection('lotto_periods');

        // นับจำนวน documents ทั้งหมด
        const totalCount = await lottoPeriodsCollection.countDocuments();
        console.log(`จำนวน documents ทั้งหมด: ${totalCount}`);

        // ตรวจสอบข้อมูลวันที่ 2025-10-26
        console.log('\n🎯 ตรวจสอบข้อมูลวันที่ 2025-10-26:');
        const specificCount = await lottoPeriodsCollection.countDocuments({ day_rounds: "2025-10-26" });
        console.log(`จำนวนข้อมูลวันที่ 2025-10-26: ${specificCount}`);

        if (specificCount > 0) {
            console.log(`✅ พบข้อมูลวันที่ 2025-10-26 จำนวน ${specificCount} รายการ`);

            // แสดงข้อมูลตัวอย่าง 5 รายการแรก
            console.log('\n📋 ข้อมูลตัวอย่าง 5 รายการแรก:');
            const sampleData = await lottoPeriodsCollection.find({ day_rounds: "2025-10-26" }).limit(5).toArray();

            sampleData.forEach((data, index) => {
                console.log(`\n${index + 1}. Document ID: ${data._id}`);
                console.log(`   day_rounds: ${data.day_rounds}`);
                console.log(`   lottoId: ${data.lottoId || 'ไม่มี'}`);
                console.log(`   name: ${data.name ? JSON.stringify(data.name) : 'ไม่มี'}`);
                console.log(`   round: ${data.round || 'ไม่มี'}`);
                console.log(`   status: ${data.status || 'ไม่มี'}`);
                console.log(`   openAt: ${data.openAt || 'ไม่มี'}`);
                console.log(`   closeAt: ${data.closeAt || 'ไม่มี'}`);

                // ตรวจสอบ lotteries ถ้ามี
                if (data.lotteries) {
                    console.log(`   lotteries: ${data.lotteries.length} รายการ`);
                    if (data.lotteries.length > 0) {
                        data.lotteries.forEach((lottery, lotteryIndex) => {
                            console.log(`     ${lotteryIndex + 1}. ${lottery.name || 'ไม่มีชื่อ'} (${lottery.type || 'ไม่มีประเภท'})`);
                        });
                    }
                } else {
                    console.log(`   lotteries: ไม่มี`);
                }
            });

            // ตรวจสอบข้อมูลทั้งหมดวันที่ 2025-10-26
            console.log('\n📊 ข้อมูลทั้งหมดวันที่ 2025-10-26:');
            const allData = await lottoPeriodsCollection.find({ day_rounds: "2025-10-26" }).toArray();

            console.log(`จำนวนข้อมูลทั้งหมด: ${allData.length}`);

            // แสดงสถิติข้อมูล
            console.log('\n📈 สถิติข้อมูล:');
            const stats = {
                total: allData.length,
                withLottoId: allData.filter(d => d.lottoId).length,
                withName: allData.filter(d => d.name).length,
                withRound: allData.filter(d => d.round).length,
                withStatus: allData.filter(d => d.status).length,
                withOpenAt: allData.filter(d => d.openAt).length,
                withCloseAt: allData.filter(d => d.closeAt).length,
                withLotteries: allData.filter(d => d.lotteries && d.lotteries.length > 0).length
            };

            console.log(`- จำนวนทั้งหมด: ${stats.total}`);
            console.log(`- มี lottoId: ${stats.withLottoId}`);
            console.log(`- มี name: ${stats.withName}`);
            console.log(`- มี round: ${stats.withRound}`);
            console.log(`- มี status: ${stats.withStatus}`);
            console.log(`- มี openAt: ${stats.withOpenAt}`);
            console.log(`- มี closeAt: ${stats.withCloseAt}`);
            console.log(`- มี lotteries: ${stats.withLotteries}`);

        } else {
            console.log('❌ ไม่พบข้อมูลวันที่ 2025-10-26');
        }

        // ตรวจสอบวันที่ทั้งหมดที่มีในฐานข้อมูล
        console.log('\n📅 ตรวจสอบวันที่ทั้งหมดที่มีในฐานข้อมูล:');
        const dateStats = await lottoPeriodsCollection.aggregate([
            { $group: { _id: "$day_rounds", count: { $sum: 1 } } },
            { $sort: { count: -1 } }
        ]).toArray();

        if (dateStats.length > 0) {
            console.log('📊 สถิติวันที่:');
            dateStats.forEach((stat, index) => {
                console.log(`${index + 1}. วันที่: ${stat._id || 'ไม่มี'} - จำนวน: ${stat.count} รายการ`);
            });
        } else {
            console.log('❌ ไม่พบข้อมูลวันที่ใดๆ');
        }

        await mongoose.disconnect();
        console.log('\n✅ การทดสอบเสร็จสิ้น');

    } catch (error) {
        console.error('❌ เกิดข้อผิดพลาด:', error);
    }
}

testLottoPeriodsConnection();
