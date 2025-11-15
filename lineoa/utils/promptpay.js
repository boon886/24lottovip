const QRCode = require('qrcode');
const { anyId } = require('promptparse/generate');
const { encode, tag, withCrcTag } = require('promptparse');

/**
 * สร้าง QR Code String สำหรับบัญชีธนาคารจริง (ไม่ใช่ PromptPay)
 * อ้างอิง: เอกสารธนาคารแห่งประเทศไทย เรื่องมาตรฐาน Thai QR Code (2562)
 * และ promptparse library: https://github.com/maythiwat/promptparse
 * ใช้รูปแบบเดียวกับ anyId แต่สำหรับบัญชีธนาคาร (BANKACC)
 * @param {string} accountNumber - เลขบัญชีธนาคาร
 * @param {string} bankCode - รหัสธนาคาร (ใช้ 3 หลักสุดท้าย เช่น "01004" -> "004")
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

    // ใช้ 3 หลักสุดท้ายของ bankCode (ตามเอกสาร BOT หน้า 15)
    // เช่น "01004" -> "004"
    const bankCode3Digits = cleanBankCode.slice(-3).padStart(3, '0');

    // รวม Bank Code (3 หลัก) + Account Number สำหรับ Sub 04
    // ตามเอกสาร BOT: Bank code (3 digit) + account no.
    const bankAccountValue = bankCode3Digits + cleanAccount;

    console.log(`🔍 generateBankAccountQRString: Account="${cleanAccount}" (${cleanAccount.length} หลัก), BankCode="${cleanBankCode}" -> 3 digits="${bankCode3Digits}"`);
    console.log(`🔍 Bank Account Value (Sub 04): "${bankAccountValue}" (${bankAccountValue.length} หลัก)`);

    // ใช้ anyId จาก promptparse โดยตรง (ตามมาตรฐาน)
    // type: 'BANKACC' = '04' สำหรับบัญชีธนาคาร
    try {
        return anyId({
            type: 'BANKACC',
            target: bankAccountValue, // Bank Code (3 หลัก) + Account Number
            amount: amount && amount > 0 ? amount : undefined
        });
    } catch (error) {
        console.error('❌ Error generating Bank Account QR string:', error);
        throw error;
    }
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
 * @param {string} accountNumber - เบอร์โทรศัพท์ (10 หลัก) หรือเลขบัตรประชาชน (13 หลัก) หรือเลขบัญชีธนาคาร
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
