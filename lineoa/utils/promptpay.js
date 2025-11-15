const QRCode = require('qrcode');
const { anyId } = require('promptparse/generate');
const { encode, tag, withCrcTag } = require('promptparse');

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
    // อ้างอิง: เอกสารธนาคารแห่งประเทศไทย หน้า 15
    // สำหรับบัญชีธนาคาร: ใช้ Sub-field 04 และรหัสธนาคาร 3 หลัก
    // Sub-field 00: Globally Unique Identifier = "A000000677010111" (Thai QR Standard)
    const guid = 'A000000677010111';
    const guidTag = tag('00', guid);

    // Sub-field 04: Bank Account (Bank code 3 หลัก + Account Number)
    // ตามเอกสาร BOT: Bank code (3 digit) + account no.
    // ใช้ 3 หลักสุดท้ายของ bankCode (เช่น "01004" -> "004")
    const bankCode3Digits = cleanBankCode.slice(-3).padStart(3, '0');
    // รวม Bank Code (3 หลัก) + Account Number
    const bankAccountValue = bankCode3Digits + cleanAccount;
    const bankAccountTag = tag('04', bankAccountValue);

    console.log(`🔍 generateBankAccountQRString: cleanAccount="${cleanAccount}" (${cleanAccount.length} หลัก), cleanBankCode="${cleanBankCode}" -> 3 digits="${bankCode3Digits}"`);
    console.log(`🔍 Bank Account Value (Sub 04): "${bankAccountValue}" (${bankAccountValue.length} หลัก)`);

    // รวม Merchant Account Information (guidTag + bankAccountTag)
    const merchantAccountInfo = encode([guidTag, bankAccountTag]);
    console.log(`🔍 merchantAccountInfo: ${merchantAccountInfo}`);
    const merchantAccountInfoTag = tag('29', merchantAccountInfo);
    console.log(`🔍 merchantAccountInfoTag: ${merchantAccountInfoTag}`);

    // สร้าง payload ตามลำดับมาตรฐาน EMV QR Code
    const tags = [];

    // 00: Payload Format Indicator = "01" (EMV QR Code)
    tags.push(tag('00', '01'));

    // 01: Point of Initiation Method
    // "11" = Dynamic QR (มีจำนวนเงิน), "12" = Static QR (ไม่มีจำนวนเงิน)
    const poiMethod = (amount && amount > 0) ? '11' : '12';
    tags.push(tag('01', poiMethod));

    // 29: Merchant Account Information
    tags.push(merchantAccountInfoTag);

    // 53: Transaction Currency = "764" (THB)
    tags.push(tag('53', '764'));

    // 54: Transaction Amount (ถ้ามีจำนวนเงิน)
    if (amount && amount > 0) {
        // จำนวนเงินต้องมีทศนิยม 2 ตำแหน่ง
        const amountStr = amount.toFixed(2);
        tags.push(tag('54', amountStr));
    }

    // 58: Country Code = "TH"
    tags.push(tag('58', 'TH'));

    // Encode และเพิ่ม CRC Tag (63)
    const payload = encode(tags);
    return withCrcTag(payload, '63');
}

/**
 * สร้าง PromptPay QR Code String ตามมาตรฐาน EMV QR Code
 * ใช้ promptparse library: https://github.com/maythiwat/promptparse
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

    // ใช้ promptparse anyId function
    // type: 'MSISDN' = เบอร์โทร, 'NATID' = เลขบัตรประชาชน
    const type = isPhone ? 'MSISDN' : 'NATID';

    try {
        return anyId({
            type: type,
            target: cleanPhone,
            amount: amount && amount > 0 ? amount : undefined
        });
    } catch (error) {
        console.error('❌ Error generating PromptPay string:', error);
        throw error;
    }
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
async function generatePromptPayQRCodeBuffer(accountNumber, amount = null, options = {}) {
    try {
        const bankCode = options.bankCode || null;
        const accountType = options.accountType || 'bank'; // 'auto', 'promptpay', 'bank'

        let qrString;

        // ถ้ามี bankCode และ accountType เป็น 'bank' หรือ 'auto' ให้ใช้รูปแบบบัญชีธนาคาร
        if (bankCode && (accountType === 'bank' || (accountType === 'auto' && bankCode.trim() !== ''))) {
            // ใช้รูปแบบบัญชีธนาคารจริง
            console.log(`🏦 สร้าง QR Code สำหรับบัญชีธนาคาร: Account=${accountNumber} (${accountNumber.length} หลัก), Bank=${bankCode} (${bankCode.length} หลัก), Amount=${amount || 'ไม่ระบุ'}`);
            qrString = generateBankAccountQRString(accountNumber, bankCode, amount);
            // Log QR String ที่สร้างขึ้นเพื่อตรวจสอบ
            console.log(`✅ QR String created (length: ${qrString.length}): ${qrString.substring(0, 100)}...`);
        } else {
            // ใช้รูปแบบ PromptPay
            console.log(`📱 สร้าง QR Code สำหรับ PromptPay: ${accountNumber}`);
            qrString = generatePromptPayString(accountNumber, amount, bankCode);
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
    generatePromptPayQRCodeBuffer
};
