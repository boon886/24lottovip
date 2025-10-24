const { processLotteryResults } = require('./process_lottery_results');
const { testLotteryData } = require('./test_lottery_data');

const runLotteryProcessing = async (mode = 'process') => {
    try {
        console.log('=== ระบบประมวลผลผลหวย ===');
        console.log(`โหมดการทำงาน: ${mode}`);

        if (mode === 'test') {
            // โหมดทดสอบ - ตรวจสอบข้อมูลก่อน
            console.log('\nเริ่มต้นทดสอบข้อมูล...');
            await testLotteryData();
        } else if (mode === 'process') {
            // โหมดประมวลผล - ดำเนินการประมวลผลจริง
            console.log('\nเริ่มต้นประมวลผลผลหวย...');
            const results = await processLotteryResults();

            if (results && results.length > 0) {
                console.log('\n=== ผลลัพธ์การประมวลผล ===');
                results.forEach((result, index) => {
                    console.log(`\nผลหวยที่ ${index + 1}:`);
                    console.log(`  Lottery: ${result.lottoName}`);
                    console.log(`  Round: ${result.round}`);
                    console.log(`  Status: ${result.status}`);
                    console.log(`  Day Round: ${result.dayRound}`);
                    console.log(`  Result: ${JSON.stringify(result.result)}`);
                });
            } else {
                console.log('\nไม่พบผลหวยที่ปิดแล้วสำหรับวันนี้');
            }
        } else {
            console.log('โหมดไม่ถูกต้อง กรุณาใช้ "test" หรือ "process"');
            return;
        }

        console.log('\nการทำงานเสร็จสิ้น!');

    } catch (error) {
        console.error('เกิดข้อผิดพลาด:', error);
        process.exit(1);
    }
};

// รับ argument จาก command line
const mode = process.argv[2] || 'process';

// เรียกใช้ function
runLotteryProcessing(mode); 