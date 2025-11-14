const axios = require('axios');
const config = require('../config');

/**
 * ตรวจสอบสลิปด้วย QR code
 * @param {string} qrCode - ข้อมูล QR code จากสลิป
 * @returns {Promise<Object>} - ข้อมูลที่ได้จาก API
 */
async function verifySlipByQRCode(qrCode) {
    try {
        const response = await axios.post(
            config.slip2go.apiUrl,
            {
                payload: {
                    qrCode: qrCode
                }
            },
            {
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${config.slip2go.apiToken}`
                },
                timeout: 30000 // 30 seconds
            }
        );

        console.log('✅ Verify slip API response:', response.status);
        return {
            success: true,
            data: response.data,
            status: response.status
        };
    } catch (error) {
        console.error('❌ Error verifying slip:', error?.response?.data || error.message);
        return {
            success: false,
            error: error?.response?.data || error.message,
            status: error?.response?.status || 500
        };
    }
}

module.exports = {
    verifySlipByQRCode
};

