const cron = require('node-cron');
const axios = require('axios');
const moment = require('moment-timezone');
const Lottery = require('../models/Lottery');
const LotteryPeriod = require('../models/LotteryPeriod');
const adminController = require('../controllers/adminController');

const ENABLE_CRONJOB = process.env.ENABLE_CRONJOB === 'true';

class CronService {
    constructor() {
        this.isRunning = false;
        this.startLottoRunning = false;
        this.baseURL = process.env.API_BASE_URL || 'http://localhost:3000';
    }

    // เริ่มต้น cronjob
    startCronJobs() {
        if (!ENABLE_CRONJOB) {
            console.log('🛑 Backend cron disabled by ENABLE_CRONJOB env. No jobs will be scheduled.');
            return;
        }
        console.log('🚀 Starting cron jobs...');

        // Cronjob สำหรับ inputResult - ทำงานเวลา 04.00 ของทุกวัน
        cron.schedule('0 4 * * *', async () => {
            console.log('⏰ InputResult Cronjob triggered at:', new Date().toISOString());
            await this.executeInputResultJob();
        }, {
            scheduled: true,
            timezone: "Asia/Bangkok" // ใช้ timezone ของไทย
        });

        // Cronjob สำหรับ startLotto - ทำงานเวลา 04.00 ของทุกวัน
        cron.schedule('0 4 * * *', async () => {
            console.log('⏰ startLotto Cronjob triggered at:', new Date().toISOString());
            await this.executeStartLottoJob();
        }, {
            scheduled: true,
            timezone: "Asia/Bangkok" // ใช้ timezone ของไทย
        });

        console.log('✅ Cron jobs started successfully');
        console.log('📅 InputResult job scheduled for 04:00 AM daily (Bangkok time)');
        console.log('📅 startLotto job scheduled for 04:00 AM daily (Bangkok time)');
    }

    // ฟังก์ชั่นสำหรับเรียก inputResult API
    async executeInputResultJob() {
        if (this.isRunning) {
            console.log('⚠️ Job is already running, skipping...');
            return;
        }

        this.isRunning = true;

        try {
            console.log('🔄 Starting inputResult job...');

            // ดึงข้อมูลรอบหวยที่ยังไม่ปิด (status = "open")
            const openPeriods = await this.getOpenLotteryPeriods();

            if (openPeriods.length === 0) {
                console.log('ℹ️ No open lottery periods found');
                return;
            }

            console.log(`📊 Found ${openPeriods.length} open lottery periods`);

            // ประมวลผลแต่ละรอบหวย
            for (const period of openPeriods) {
                await this.processLotteryPeriod(period);
            }

            console.log('✅ InputResult job completed successfully');

        } catch (error) {
            console.error('❌ Error in inputResult job:', error);
        } finally {
            this.isRunning = false;
        }
    }

    // ดึงข้อมูลรอบหวยที่ยังไม่ปิด
    async getOpenLotteryPeriods() {
        try {
            const response = await axios.get(`${this.baseURL}/api/lottery/periods/open`);
            return response.data || [];
        } catch (error) {
            console.error('Error fetching open periods:', error);
            return [];
        }
    }

    // ประมวลผลรอบหวยแต่ละรอบ
    async processLotteryPeriod(period) {
        try {
            console.log(`🎯 Processing period: ${period.name} (ID: ${period._id})`);

            // สร้างข้อมูลผลหวยจำลอง (คุณสามารถปรับแต่งตามความต้องการ)
            const resultData = this.generateMockResult();

            // เรียก inputResult API
            const response = await axios.post(`${this.baseURL}/api/results/input`, {
                idld: period._id,
                dmy: moment().format('DD/MM/YYYY'),
                aw_3up: resultData.aw_3up,
                aw_2up: resultData.aw_2up,
                aw_2down: resultData.aw_2down
            });

            console.log(`✅ Period ${period.name} processed successfully`);
            console.log(`📈 Result: ${JSON.stringify(resultData)}`);

        } catch (error) {
            console.error(`❌ Error processing period ${period.name}:`, error.message);
        }
    }

    // สร้างข้อมูลผลหวยจำลอง (คุณสามารถปรับแต่งหรือดึงจาก API อื่น)
    generateMockResult() {
        // สร้างเลข 3 บน (000-999)
        const aw_3up = Math.floor(Math.random() * 1000).toString().padStart(3, '0');

        // สร้างเลข 2 บน (00-99)
        const aw_2up = Math.floor(Math.random() * 100).toString().padStart(2, '0');

        // สร้างเลข 2 ล่าง (00-99)
        const aw_2down = Math.floor(Math.random() * 100).toString().padStart(2, '0');

        return {
            aw_3up,
            aw_2up,
            aw_2down
        };
    }

    // ฟังก์ชั่นสำหรับเรียก startLotto
    async executeStartLottoJob() {
        if (this.startLottoRunning) {
            console.log('⚠️ startLotto job is already running, skipping...');
            return;
        }

        this.startLottoRunning = true;

        try {
            console.log('🔄 Starting startLotto job...');

            // เรียกใช้ startLotto function โดยตรง (ไม่ผ่าน HTTP)
            const mockRequest = {};
            const mockResponse = {
                json: (data) => {
                    if (data.success) {
                        console.log('✅ startLotto job completed successfully');
                        console.log(`📊 Created ${data.created.length} lottery periods`);
                        console.log(`📊 Total open periods: ${data.totalOpen}`);

                        // แสดงรายละเอียดที่สร้างใหม่
                        data.created.forEach((lottery, index) => {
                            console.log(`   ${index + 1}. ${lottery.name} (${lottery.type}) - Day: ${lottery.day_rounds}`);
                        });
                    } else {
                        console.log('⚠️ startLotto job completed with warnings');
                    }
                },
                status: (code) => ({
                    json: (data) => {
                        console.error('❌ Error in startLotto job:', data.message);
                    }
                })
            };

            // เรียกใช้ startLotto function โดยตรง
            await adminController.startLotto(mockRequest, mockResponse);

        } catch (error) {
            console.error('❌ Error in startLotto job:', error.message);
        } finally {
            this.startLottoRunning = false;
        }
    }

    // หยุด cronjob
    stopCronJobs() {
        console.log('🛑 Stopping cron jobs...');
        cron.getTasks().forEach(task => task.stop());
        console.log('✅ Cron jobs stopped');
    }

    // ตรวจสอบสถานะ cronjob
    getStatus() {
        const tasks = cron.getTasks();
        return {
            inputResultRunning: this.isRunning,
            startLottoRunning: this.startLottoRunning,
            activeJobs: Object.keys(tasks).length,
            tasks: Object.keys(tasks)
        };
    }
}

module.exports = CronService; 