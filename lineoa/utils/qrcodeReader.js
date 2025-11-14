const jsQR = require('jsqr');
const sharp = require('sharp');
const axios = require('axios');

/**
 * อ่าน QR code จาก buffer ของรูปภาพ
 * @param {Buffer} imageBuffer - Buffer ของรูปภาพ
 * @returns {Promise<string|null>} - ข้อมูลใน QR code หรือ null ถ้าไม่พบ
 */
async function readQRCodeFromBuffer(imageBuffer) {
    try {
        // ใช้ sharp เพื่อแปลงรูปภาพเป็น raw RGBA buffer
        const { data, info } = await sharp(imageBuffer)
            .ensureAlpha() // เพิ่ม alpha channel ถ้าไม่มี
            .raw() // แปลงเป็น raw pixel data
            .toBuffer({ resolveWithObject: true });
        
        // sharp จะให้ข้อมูลเป็น RGBA format
        // jsQR ต้องการ Uint8ClampedArray
        const imageData = {
            data: new Uint8ClampedArray(data),
            width: info.width,
            height: info.height
        };
        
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

