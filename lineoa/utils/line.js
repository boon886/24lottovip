const axios = require('axios');
const config = require('../config');

/**
 * ส่ง Typing Indicator (แสดงแอนิเมชัน loading) ให้ผู้ใช้
 * @param {string} userId - LINE User ID
 * @param {number} durationSeconds - ระยะเวลาแสดง loading (วินาที) ระหว่าง 5-60
 * @returns {Promise<boolean>} - true ถ้าสำเร็จ, false ถ้าเกิดข้อผิดพลาด
 */
async function sendLoadingIndicator(userId, durationSeconds = 10) {
    try {
        await axios.post('https://api.line.me/v2/bot/chat/loading/start', {
            chatId: userId,
            loadingSeconds: Math.max(5, Math.min(durationSeconds, 60)),
        }, {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${config.line.channelAccessToken}`,
            },
            timeout: 5000,
        });
        return true;
    } catch (e) {
        console.warn('⚠️ sendLoadingIndicator failed:', e?.response?.data || e?.message);
        return false;
    }
}

module.exports = {
    sendLoadingIndicator
};

