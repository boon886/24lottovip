const mongoose = require('mongoose');
const LotteryPeriod = require('../../models/LotteryPeriod');

// ใช้การตั้งค่าฐานข้อมูลเดียวกับ Backend
mongoose.connect('mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017', {
    dbName: 'mglotto',
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'MongoDB connection error:'));
db.once('open', async () => {
    console.log('✅ เชื่อมต่อฐานข้อมูลสำเร็จ');

    try {
        // ลบ periods เก่า (ถ้ามี) - ใช้ try-catch เพื่อหลีกเลี่ยง authentication error
        try {
            await LotteryPeriod.deleteMany({});
            console.log('🗑️ ลบ periods เก่าแล้ว');
        } catch (deleteError) {
            console.log('⚠️ ไม่สามารถลบ periods เก่าได้ (อาจเป็นเพราะ authentication):', deleteError.message);
        }

        // สร้าง periods ตัวอย่าง
        const samplePeriods = [
            {
                lottoId: '507f1f77bcf86cd799439012',
                name: 'หวยยี่กี งวดที่ 1',
                status: 'closed',
                closeAt: new Date('2025-07-05T18:00:00Z'),
                createdAt: new Date(),
                result: {
                    aw_3up: '123',
                    aw_2up: '45',
                    aw_2down: '67',
                    t3: ['123', '234', '345'],
                    run1up: ['1', '2', '3'],
                    run1down: ['4', '5', '6']
                }
            },
            {
                lottoId: '507f1f77bcf86cd799439012',
                name: 'หวยยี่กี งวดที่ 2',
                status: 'closed',
                closeAt: new Date('2025-07-05T20:00:00Z'),
                createdAt: new Date(),
                result: {
                    aw_3up: '456',
                    aw_2up: '78',
                    aw_2down: '90',
                    t3: ['456', '567', '678'],
                    run1up: ['4', '5', '6'],
                    run1down: ['7', '8', '9']
                }
            },
            {
                lottoId: '507f1f77bcf86cd799439013',
                name: 'หวยหุ้น งวดที่ 1',
                status: 'closed',
                closeAt: new Date('2025-07-05T19:00:00Z'),
                createdAt: new Date(),
                result: {
                    aw_3up: '789',
                    aw_2up: '12',
                    aw_2down: '34',
                    t3: ['789', '890', '901'],
                    run1up: ['7', '8', '9'],
                    run1down: ['0', '1', '2']
                }
            },
            {
                lottoId: '507f1f77bcf86cd799439014',
                name: 'หวยลาว งวดที่ 1',
                status: 'closed',
                closeAt: new Date('2025-07-04T18:00:00Z'),
                createdAt: new Date('2025-07-04'),
                result: {
                    aw_3up: '321',
                    aw_2up: '54',
                    aw_2down: '76',
                    t3: ['321', '432', '543'],
                    run1up: ['3', '2', '1'],
                    run1down: ['6', '5', '4']
                }
            }
        ];

        // บันทึก periods
        const createdPeriods = await LotteryPeriod.insertMany(samplePeriods);
        console.log(`✅ สร้าง periods ตัวอย่าง ${createdPeriods.length} รายการ:`);

        createdPeriods.forEach((period, index) => {
            console.log(`${index + 1}. ID: ${period._id}`);
            console.log(`   lottoId: ${period.lottoId}`);
            console.log(`   name: ${period.name}`);
            console.log(`   status: ${period.status}`);
            console.log(`   closeAt: ${period.closeAt}`);
            console.log('---');
        });

        console.log('\n✅ สร้าง periods ตัวอย่างเสร็จสิ้น');

    } catch (error) {
        console.error('❌ Error creating sample periods:', error);
    } finally {
        mongoose.connection.close();
        console.log('🔌 ปิดการเชื่อมต่อฐานข้อมูล');
    }
}); 