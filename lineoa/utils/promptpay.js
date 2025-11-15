const QRCode = require('qrcode');

/**
 * สร้าง TLV (Tag-Length-Value) field สำหรับ EMV QR Code
 * @param {string} tag - Tag ID (2 หลัก)
 * @param {string} value - ค่าของ field
 * @returns {string} - TLV string
 */
function createTLV(tag, value) {
    const length = String(value.length).padStart(2, '0');
    return tag + length + value;
}

/**
 * สร้าง QR Code String สำหรับบัญชีธนาคารจริง (ไม่ใช่ PromptPay)
 * อ้างอิง: เอกสารธนาคารแห่งประเทศไทย เรื่องมาตรฐาน Thai QR Code (2562)
 * และ promptparse library: https://github.com/maythiwat/promptparse
 * @param {string} accountNumber - เลขบัญชีธนาคาร
 * @param {string} bankCode - รหัสธนาคาร (8 หลัก เช่น "00100000")
 * @param {number} amount - จำนวนเงิน (ถ้าไม่ระบุจะสร้าง Static QR)
 * @returns {string} - QR Code String สำหรับบัญชีธนาคาร
 */
function generateBankAccountQRString(accountNumber, bankCode, amount = null) {
    // ลบเครื่องหมาย - และช่องว่างออก
    const cleanAccount = accountNumber.replace(/[-\s]/g, '');
    const cleanBankCode = bankCode ? bankCode.replace(/[-\s]/g, '') : '';

    if (!cleanAccount || cleanAccount.length === 0) {
        throw new Error('ต้องระบุเลขบัญชีธนาคาร');
    }

    if (!cleanBankCode || cleanBankCode.length === 0) {
        throw new Error('ต้องระบุรหัสธนาคาร');
    }

    // สร้าง Merchant Account Information (29) - TLV format
    // Sub-field 00: Globally Unique Identifier = "A000000677010111" (Thai QR Standard)
    const guid = 'A000000677010111';
    const guidField = createTLV('00', guid);

    // Sub-field 01: Bank Code (8 หลัก)
    // รหัสธนาคาร 8 หลัก (เช่น "00100000" สำหรับธนาคารกรุงเทพ)
    const bankCodePadded = cleanBankCode.padStart(8, '0').substring(0, 8);
    const bankCodeField = createTLV('01', bankCodePadded);

    // Sub-field 02: Account Number
    // เลขบัญชีธนาคาร
    const accountField = createTLV('02', cleanAccount);

    // รวม Merchant Account Information
    const merchantAccountInfo = guidField + bankCodeField + accountField;
    const merchantAccountInfoField = createTLV('29', merchantAccountInfo);

    // สร้าง payload ตามลำดับมาตรฐาน EMV QR Code
    let payload = '';

    // 00: Payload Format Indicator = "01" (EMV QR Code)
    payload += createTLV('00', '01');

    // 01: Point of Initiation Method
    // "11" = Dynamic QR (มีจำนวนเงิน), "12" = Static QR (ไม่มีจำนวนเงิน)
    const poiMethod = (amount && amount > 0) ? '11' : '12';
    payload += createTLV('01', poiMethod);

    // 29: Merchant Account Information
    payload += merchantAccountInfoField;

    // 53: Transaction Currency = "764" (THB)
    payload += createTLV('53', '764');

    // 54: Transaction Amount (ถ้ามีจำนวนเงิน)
    if (amount && amount > 0) {
        // จำนวนเงินต้องมีทศนิยม 2 ตำแหน่ง
        const amountStr = amount.toFixed(2);
        payload += createTLV('54', amountStr);
    }

    // 58: Country Code = "TH"
    payload += createTLV('58', 'TH');

    // 63: CRC - คำนวณจากข้อมูลทั้งหมดก่อนใส่ CRC
    const dataWithoutCRC = payload;
    const crc = calculateCRC16(dataWithoutCRC);
    payload += createTLV('63', crc);

    return payload;
}

/**
 * สร้าง PromptPay QR Code String ตามมาตรฐาน EMV QR Code
 * อ้างอิง: เอกสารธนาคารแห่งประเทศไทย เรื่องมาตรฐาน Thai QR Code (2562)
 * และ promptparse library: https://github.com/maythiwat/promptparse
 * @param {string} phoneNumber - เบอร์โทรศัพท์ (10 หลัก) หรือเลขบัตรประชาชน (13 หลัก)
 * @param {number} amount - จำนวนเงิน (ถ้าไม่ระบุจะสร้าง Static QR)
 * @param {string} bankCode - รหัสธนาคาร (optional - สำหรับ PromptPay ไม่จำเป็น)
 * @returns {string} - PromptPay QR Code String
 */
function generatePromptPayString(phoneNumber, amount = null, bankCode = null) {
    // ลบเครื่องหมาย - และช่องว่างออก
    const cleanPhone = phoneNumber.replace(/[-\s]/g, '');

    // ตรวจสอบความยาว
    if (cleanPhone.length !== 10 && cleanPhone.length !== 13) {
        throw new Error('เบอร์โทรศัพท์ต้องมี 10 หลัก หรือเลขบัตรประชาชนต้องมี 13 หลัก');
    }

    // ตรวจสอบว่าเป็นเบอร์โทร (10 หลัก) หรือเลขบัตรประชาชน (13 หลัก)
    const isPhone = cleanPhone.length === 10;

    // สร้าง Merchant Account Information (29) - TLV format
    // Sub-field 00: Globally Unique Identifier = "A000000677010111" (PromptPay)
    const guid = 'A000000677010111';
    const guidField = createTLV('00', guid);

    // Sub-field 01: Account ID
    // สำหรับเบอร์โทร: Tag = "01", Value = "0066" + เบอร์โทร (10 หลัก) = 14 หลัก
    // สำหรับเลขบัตรประชาชน: Tag = "01", Value = "0013" + เลขบัตรประชาชน (13 หลัก) = 17 หลัก
    let accountValue;
    if (isPhone) {
        // เบอร์โทร: "0066" + เบอร์โทร 10 หลัก = 14 หลัก
        accountValue = '0066' + cleanPhone;
    } else {
        // เลขบัตรประชาชน: "0013" + เลขบัตรประชาชน 13 หลัก = 17 หลัก
        accountValue = '0013' + cleanPhone;
    }
    const accountField = createTLV('01', accountValue);

    // Sub-field 02: Bank Code (optional สำหรับ PromptPay)
    // สำหรับ PromptPay Bank Code ไม่จำเป็น แต่ถ้ามีก็ใส่ได้
    let bankCodeField = '';
    if (bankCode && bankCode.trim() !== '') {
        const cleanBankCode = bankCode.trim();
        bankCodeField = createTLV('02', cleanBankCode);
    }

    // รวม Merchant Account Information
    const merchantAccountInfo = guidField + accountField + bankCodeField;
    const merchantAccountInfoField = createTLV('29', merchantAccountInfo);

    // สร้าง payload ตามลำดับมาตรฐาน EMV QR Code
    let payload = '';

    // 00: Payload Format Indicator = "01" (EMV QR Code)
    payload += createTLV('00', '01');

    // 01: Point of Initiation Method
    // "11" = Dynamic QR (มีจำนวนเงิน), "12" = Static QR (ไม่มีจำนวนเงิน)
    const poiMethod = (amount && amount > 0) ? '11' : '12';
    payload += createTLV('01', poiMethod);

    // 29: Merchant Account Information
    payload += merchantAccountInfoField;

    // 53: Transaction Currency = "764" (THB)
    payload += createTLV('53', '764');

    // 54: Transaction Amount (ถ้ามีจำนวนเงิน)
    if (amount && amount > 0) {
        // จำนวนเงินต้องมีทศนิยม 2 ตำแหน่ง
        const amountStr = amount.toFixed(2);
        payload += createTLV('54', amountStr);
    }

    // 58: Country Code = "TH"
    payload += createTLV('58', 'TH');

    // 63: CRC - คำนวณจากข้อมูลทั้งหมดก่อนใส่ CRC
    const dataWithoutCRC = payload;
    const crc = calculateCRC16(dataWithoutCRC);
    payload += createTLV('63', crc);

    return payload;
}

/**
 * คำนวณ CRC16 checksum สำหรับ PromptPay ตามมาตรฐาน EMV QR Code
 * ใช้ polynomial 0x1021 (CRC-16-CCITT)
 * @param {string} data - ข้อมูลที่ต้องการคำนวณ CRC (string)
 * @returns {string} - CRC16 checksum (4 ตัวอักษร hex)
 */
function calculateCRC16(data) {
    const polynomial = 0x1021;
    let crc = 0xFFFF;

    // คำนวณ CRC16 สำหรับแต่ละ byte
    for (let i = 0; i < data.length; i++) {
        const byte = data.charCodeAt(i);
        crc ^= (byte << 8);

        for (let j = 0; j < 8; j++) {
            if (crc & 0x8000) {
                crc = ((crc << 1) ^ polynomial) & 0xFFFF;
            } else {
                crc = (crc << 1) & 0xFFFF;
            }
        }
    }

    return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * สร้าง PromptPay QR Code Image (Base64)
 * @param {string} phoneNumber - เบอร์โทรศัพท์ (10 หลัก) หรือเลขบัตรประชาชน (13 หลัก)
 * @param {number} amount - จำนวนเงิน (ถ้าไม่ระบุจะสร้าง Static QR)
 * @param {object} options - ตัวเลือกเพิ่มเติม (อาจมี bankCode)
 * @returns {Promise<string>} - Base64 image string
 */
async function generatePromptPayQRCode(phoneNumber, amount = null, options = {}) {
    try {
        const bankCode = options.bankCode || null;
        // สร้าง PromptPay string ตามมาตรฐาน EMV QR Code
        const promptPayString = generatePromptPayString(phoneNumber, amount, bankCode);

        // สร้าง QR Code image
        const qrOptions = {
            errorCorrectionLevel: 'M', // Error Correction Level M (15% recovery)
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
 * @param {string} phoneNumber - เบอร์โทรศัพท์ (10 หลัก) หรือเลขบัตรประชาชน (13 หลัก) หรือเลขบัญชีธนาคาร
 * @param {number} amount - จำนวนเงิน (ถ้าไม่ระบุจะสร้าง Static QR)
 * @param {object} options - ตัวเลือกเพิ่มเติม (อาจมี bankCode, accountType)
 * @returns {Promise<Buffer>} - Image buffer
 */
async function generatePromptPayQRCodeBuffer(phoneNumber, amount = null, options = {}) {
    try {
        const bankCode = options.bankCode || null;
        const accountType = options.accountType || 'auto'; // 'auto', 'promptpay', 'bank'

        let qrString;

        // ถ้ามี bankCode และ accountType เป็น 'bank' หรือ 'auto' ให้ใช้รูปแบบบัญชีธนาคาร
        if (bankCode && (accountType === 'bank' || (accountType === 'auto' && bankCode.trim() !== ''))) {
            // ใช้รูปแบบบัญชีธนาคารจริง
            console.log(`🏦 สร้าง QR Code สำหรับบัญชีธนาคาร: ${phoneNumber}, Bank: ${bankCode}`);
            qrString = generateBankAccountQRString(phoneNumber, bankCode, amount);
        } else {
            // ใช้รูปแบบ PromptPay
            console.log(`📱 สร้าง QR Code สำหรับ PromptPay: ${phoneNumber}`);
            qrString = generatePromptPayString(phoneNumber, amount, bankCode);
        }

        const qrOptions = {
            errorCorrectionLevel: 'M', // Error Correction Level M (15% recovery)
            type: 'image/png',
            margin: 2,
            width: options.width || 300,
            ...options
        };

        const buffer = await QRCode.toBuffer(qrString, qrOptions);
        return buffer;
    } catch (error) {
        console.error('❌ Error generating PromptPay QR Code Buffer:', error);
        throw error;
    }
}

module.exports = {
    generatePromptPayString,
    generateBankAccountQRString,
    generatePromptPayQRCode,
    generatePromptPayQRCodeBuffer,
    calculateCRC16
};

