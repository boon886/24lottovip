const CronService = require('./services/cronService');

// สร้าง instance ของ CronService
const cronService = new CronService();

// ฟังก์ชั่นสำหรับเริ่มต้น cronjob
function initializeCronJobs() {
    try {
        console.log('🔄 Initializing cron jobs...');
        cronService.startCronJobs();
        console.log('✅ Cron jobs initialized successfully');
    } catch (error) {
        console.error('❌ Error initializing cron jobs:', error);
    }
}

// ฟังก์ชั่นสำหรับหยุด cronjob
function stopCronJobs() {
    try {
        console.log('🛑 Stopping cron jobs...');
        cronService.stopCronJobs();
        console.log('✅ Cron jobs stopped successfully');
    } catch (error) {
        console.error('❌ Error stopping cron jobs:', error);
    }
}

// ฟังก์ชั่นสำหรับตรวจสอบสถานะ cronjob
function getCronStatus() {
    return cronService.getStatus();
}

// Export functions สำหรับใช้ในแอปพลิเคชัน
module.exports = {
    initializeCronJobs,
    stopCronJobs,
    getCronStatus,
    cronService
}; 