const QRCode = require('qrcode');

/**
 * สร้าง PromptPay QR Code String
 * @param {string} phoneNumber - เบอร์โทรศัพท์หรือเลขบัตรประชาชน (13 หลัก)
 * @param {number} amount - จำนวนเงิน
 * @returns {string} - PromptPay QR Code String
 */
function generatePromptPayString(phoneNumber, amount) {
    // ลบเครื่องหมาย - และช่องว่างออก
    const cleanPhone = phoneNumber.replace(/[-\s]/g, '');
    
    // ตรวจสอบว่าเป็นเบอร์โทร (10 หลัก) หรือเลขบัตรประชาชน (13 หลัก)
    const isPhone = cleanPhone.length === 10;
    const tag = isPhone ? '01130066' : '01170013'; // 01 = phone, 02 = national ID
    const accountId = cleanPhone.padStart(13, '0');
    
    // สร้าง PromptPay payload
    // Format: 00020101021153037645802TH29370016A000000677010111 + tag + accountId + 5802TH6304 + CRC16
    let payload = '000201010211';
    
    // Point of Initiation Method (Static QR)
    payload += '5303764';
    
    // Currency (THB)
    payload += '5802TH';
    
    // Merchant Account Information
    payload += '29370016A000000677010111';
    payload += tag;
    payload += accountId;
    
    // Country Code
    payload += '5802TH';
    
    // CRC16 checksum (จะคำนวณทีหลัง)
    const crcPlaceholder = '6304';
    payload += crcPlaceholder;
    
    // คำนวณ CRC16
    const crc = calculateCRC16(payload);
    payload = payload.replace(crcPlaceholder, '6304' + crc);
    
    return payload;
}

/**
 * คำนวณ CRC16 checksum สำหรับ PromptPay
 * @param {string} data - ข้อมูลที่ต้องการคำนวณ CRC
 * @returns {string} - CRC16 checksum (4 ตัวอักษร hex)
 */
function calculateCRC16(data) {
    const polynomial = 0x1021;
    let crc = 0xFFFF;
    
    for (let i = 0; i < data.length; i++) {
        crc ^= (data.charCodeAt(i) << 8);
        for (let j = 0; j < 8; j++) {
            if (crc & 0x8000) {
                crc = (crc << 1) ^ polynomial;
            } else {
                crc = crc << 1;
            }
            crc &= 0xFFFF;
        }
    }
    
    return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * สร้าง PromptPay QR Code Image (Base64)
 * @param {string} phoneNumber - เบอร์โทรศัพท์หรือเลขบัตรประชาชน
 * @param {number} amount - จำนวนเงิน (ถ้าไม่ระบุจะไม่ใส่จำนวนเงิน)
 * @param {object} options - ตัวเลือกเพิ่มเติม
 * @returns {Promise<string>} - Base64 image string
 */
async function generatePromptPayQRCode(phoneNumber, amount = null, options = {}) {
    try {
        // สร้าง PromptPay string
        let promptPayString = generatePromptPayString(phoneNumber, amount);
        
        // ถ้ามีจำนวนเงิน ให้เพิ่ม amount field
        if (amount && amount > 0) {
            // แทรก amount field หลัง 5303764
            const amountStr = amount.toFixed(2);
            const amountField = `54${String(amountStr.length).padStart(2, '0')}${amountStr}`;
            promptPayString = promptPayString.replace('5303764', `5303764${amountField}`);
            
            // คำนวณ CRC ใหม่
            const crcPlaceholder = '6304';
            const crcIndex = promptPayString.lastIndexOf(crcPlaceholder);
            if (crcIndex !== -1) {
                const dataWithoutCRC = promptPayString.substring(0, crcIndex);
                const crc = calculateCRC16(dataWithoutCRC);
                promptPayString = promptPayString.substring(0, crcIndex) + crcPlaceholder + crc;
            }
        }
        
        // สร้าง QR Code image
        const qrOptions = {
            errorCorrectionLevel: 'M',
            type: 'image/png',
            quality: 0.92,
            margin: 2,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            },
            width: options.width || 300,
            ...options
        };
        
        const qrCodeDataURL = await QRCode.toDataURL(promptPayString, qrOptions);
        return qrCodeDataURL;
    } catch (error) {
        console.error('❌ Error generating PromptPay QR Code:', error);
        throw error;
    }
}

/**
 * สร้าง PromptPay QR Code Image Buffer (สำหรับส่งเป็นไฟล์)
 * @param {string} phoneNumber - เบอร์โทรศัพท์หรือเลขบัตรประชาชน
 * @param {number} amount - จำนวนเงิน
 * @param {object} options - ตัวเลือกเพิ่มเติม
 * @returns {Promise<Buffer>} - Image buffer
 */
async function generatePromptPayQRCodeBuffer(phoneNumber, amount = null, options = {}) {
    try {
        let promptPayString = generatePromptPayString(phoneNumber, amount);
        
        if (amount && amount > 0) {
            const amountStr = amount.toFixed(2);
            const amountField = `54${String(amountStr.length).padStart(2, '0')}${amountStr}`;
            promptPayString = promptPayString.replace('5303764', `5303764${amountField}`);
            
            const crcPlaceholder = '6304';
            const crcIndex = promptPayString.lastIndexOf(crcPlaceholder);
            if (crcIndex !== -1) {
                const dataWithoutCRC = promptPayString.substring(0, crcIndex);
                const crc = calculateCRC16(dataWithoutCRC);
                promptPayString = promptPayString.substring(0, crcIndex) + crcPlaceholder + crc;
            }
        }
        
        const qrOptions = {
            errorCorrectionLevel: 'M',
            type: 'image/png',
            margin: 2,
            width: options.width || 300,
            ...options
        };
        
        const buffer = await QRCode.toBuffer(promptPayString, qrOptions);
        return buffer;
    } catch (error) {
        console.error('❌ Error generating PromptPay QR Code Buffer:', error);
        throw error;
    }
}

module.exports = {
    generatePromptPayString,
    generatePromptPayQRCode,
    generatePromptPayQRCodeBuffer,
    calculateCRC16
};

