const { cronService, getCronStatus } = require('../cronInit');
const adminController = require('./adminController');

const cronController = {
    // GET /api/cron/status - ตรวจสอบสถานะ cronjob
    getStatus: async (req, res) => {
        try {
            const status = getCronStatus();
            res.json({
                success: true,
                status: status
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: err.message });
        }
    },

    // POST /api/cron/start - เริ่มต้น cronjob
    startCronJobs: async (req, res) => {
        try {
            cronService.startCronJobs();
            res.json({
                success: true,
                message: 'Cron jobs started successfully'
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: err.message });
        }
    },

    // POST /api/cron/stop - หยุด cronjob
    stopCronJobs: async (req, res) => {
        try {
            cronService.stopCronJobs();
            res.json({
                success: true,
                message: 'Cron jobs stopped successfully'
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: err.message });
        }
    },

    // POST /api/cron/execute - เรียกใช้งาน cronjob ทันที (สำหรับทดสอบ)
    executeNow: async (req, res) => {
        try {
            console.log('🚀 Manual execution of inputResult job...');

            // เรียกใช้งาน cronjob ทันที
            await cronService.executeInputResultJob();

            res.json({
                success: true,
                message: 'InputResult cron job executed successfully'
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: err.message });
        }
    },

    // POST /api/cron/execute-startlotto - เรียกใช้งาน startLotto job ทันที (สำหรับทดสอบ)
    executeStartLottoNow: async (req, res) => {
        try {
            console.log('🚀 Manual execution of startLotto job...');

            // เรียกใช้งาน startLotto function โดยตรง
            await adminController.startLotto(req, res);

        } catch (err) {
            console.error(err);
            res.status(500).json({ message: err.message });
        }
    },

    // GET /api/cron/schedule - ดูตารางเวลาของ cronjob
    getSchedule: async (req, res) => {
        try {
            const schedule = {
                inputResult: {
                    cron: '0 4 * * *',
                    description: 'ทำงานเวลา 04:00 ของทุกวัน (Bangkok time)',
                    timezone: 'Asia/Bangkok',
                    nextRun: '04:00 AM daily'
                },
                startLotto: {
                    cron: '0 4 * * *',
                    description: 'สร้างรอบหวยใหม่เวลา 04:00 ของทุกวัน (Bangkok time)',
                    timezone: 'Asia/Bangkok',
                    nextRun: '04:00 AM daily'
                }
            };

            res.json({
                success: true,
                schedule: schedule
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ message: err.message });
        }
    }
};

module.exports = cronController; 