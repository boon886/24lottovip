const jsQR = require('jsqr');
const { createCanvas, loadImage } = require('canvas');
const axios = require('axios');

/**
 * อ่าน QR code จาก buffer ของรูปภาพ
 * @param {Buffer} imageBuffer - Buffer ของรูปภาพ
 * @returns {Promise<string|null>} - ข้อมูลใน QR code หรือ null ถ้าไม่พบ
 */
async function readQRCodeFromBuffer(imageBuffer) {
    try {
        // โหลดรูปภาพจาก buffer
        const img = await loadImage(imageBuffer);
        
        // สร้าง canvas และวาดรูปภาพลงไป
        const canvas = createCanvas(img.width, img.height);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        
        // ดึงข้อมูล pixel จาก canvas
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        
        // อ่าน QR code
        const code = jsQR(imageData.data, imageData.width, imageData.height);
        
        if (code) {
            console.log('✅ พบ QR code:', code.data);
            return code.data;
        } else {
            console.log('❌ ไม่พบ QR code ในรูปภาพ');
            return null;
        }
    } catch (error) {
        console.error('❌ Error reading QR code from buffer:', error);
        throw error;
    }
}

/**
 * อ่าน QR code จาก URL ของรูปภาพ
 * @param {string} imageUrl - URL ของรูปภาพ
 * @returns {Promise<string|null>} - ข้อมูลใน QR code หรือ null ถ้าไม่พบ
 */
async function readQRCodeFromUrl(imageUrl) {
    try {
        // ดาวน์โหลดรูปภาพจาก URL
        const response = await axios.get(imageUrl, {
            responseType: 'arraybuffer',
            timeout: 30000
        });
        
        const imageBuffer = Buffer.from(response.data);
        
        // อ่าน QR code จาก buffer
        return await readQRCodeFromBuffer(imageBuffer);
    } catch (error) {
        console.error('❌ Error reading QR code from URL:', error);
        throw error;
    }
}

module.exports = {
    readQRCodeFromBuffer,
    readQRCodeFromUrl
};

