const mongoose = require('mongoose');
const config = require('../config');

/**
 * ดึงข้อมูลบัญชีธนาคารที่สามารถใช้งานได้จากฐานข้อมูล (จาก parent user)
 * @param {string} userId - User ID (ObjectId string)
 * @returns {Promise<Array>} - รายการบัญชีธนาคาร
 */
async function getAvailableBankAccounts(userId) {
    try {
        console.log(`🔗 ดึงข้อมูลบัญชีธนาคารจากฐานข้อมูลสำหรับ User ID: ${userId}`);

        // ตรวจสอบว่า mongoose เชื่อมต่อแล้วหรือยัง
        if (mongoose.connection.readyState !== 1) {
            console.error('❌ MongoDB connection is not ready');
            return [];
        }

        // ตรวจสอบว่า userId เป็น valid ObjectId หรือไม่
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            console.error('❌ Invalid ObjectId format:', userId);
            return [];
        }

        // ใช้ database ที่กำหนดใน config
        const db = mongoose.connection.useDb(config.database.name);
        const usersCollection = db.collection('users');

        // ค้นหาผู้ใช้และดึงข้อมูล parent
        const user = await usersCollection.findOne(
            { _id: new mongoose.Types.ObjectId(userId) },
            { projection: { parent: 1, username: 1 } }
        );

        if (!user) {
            console.log(`❌ ไม่พบผู้ใช้ ID: ${userId}`);
            return [];
        }

        console.log(`👤 พบผู้ใช้: ${user.username || userId}`);

        // ตรวจสอบว่ามี parent หรือไม่
        if (!user.parent) {
            console.log(`⚠️ ผู้ใช้ ${user.username || userId} ไม่มี parent`);
            return [];
        }

        const parentId = user.parent;
        console.log(`👨‍👦 Parent ID: ${parentId}`);

        // ค้นหาข้อมูล parent user และดึงข้อมูล bankAccounts
        const parentUser = await usersCollection.findOne(
            { _id: new mongoose.Types.ObjectId(parentId) },
            { projection: { bankAccounts: 1, username: 1 } }
        );

        if (!parentUser) {
            console.log(`❌ ไม่พบ parent user ID: ${parentId}`);
            return [];
        }

        console.log(`✅ พบ parent user: ${parentUser.username || parentId}`);

        const bankAccounts = parentUser.bankAccounts || [];

        console.log(`📋 พบบัญชีธนาคารในฐานข้อมูล: ${bankAccounts.length} รายการ`);

        // กรองเฉพาะบัญชีที่ active และมีข้อมูล accountNumber
        const availableAccounts = bankAccounts.filter(account => {
            // ตรวจสอบว่ามีข้อมูลที่จำเป็น
            if (!account) return false;

            // ตรวจสอบว่ามี accountNumber (ใช้เป็น PromptPay ID)
            const hasAccountNumber = account.accountNumber && account.accountNumber.trim() !== '';

            // ตรวจสอบสถานะ (ถ้ามี field status)
            const isActive =
                account.status !== 'inactive' &&
                account.isActive !== false &&
                account.status !== 'disabled';

            return hasAccountNumber && isActive;
        });

        console.log(`✅ พบบัญชีธนาคารที่ใช้งานได้: ${availableAccounts.length} รายการ`);

        // Log รายละเอียดบัญชีที่พบ
        if (availableAccounts.length > 0) {
            availableAccounts.forEach((account, index) => {
                console.log(`  ${index + 1}. ${account.bankCode || 'N/A'} - ${account.accountName || 'N/A'} (Account: ${account.accountNumber})`);
            });
        }

        return availableAccounts;
    } catch (error) {
        console.error('❌ Error fetching bank accounts from database:', error.message);
        console.error('❌ Error stack:', error.stack);
        return [];
    }
}

/**
 * ดึงบัญชีธนาคารหลัก (primary account) จาก parent user
 * ใช้ bankAccounts[0].accountNumber เป็น PromptPay ID
 * @param {string} userId - User ID (ObjectId string)
 * @returns {Promise<Object|null>} - บัญชีธนาคารหลัก หรือ null
 */
async function getPrimaryBankAccount(userId) {
    try {
        const accounts = await getAvailableBankAccounts(userId);

        if (accounts.length === 0) {
            console.log('❌ ไม่พบบัญชีธนาคารที่ใช้งานได้');
            return null;
        }

        // หาบัญชีที่ marked เป็น primary หรือ default
        const primaryAccount = accounts.find(account =>
            account.isPrimary === true ||
            account.primary === true ||
            account.isDefault === true ||
            account.default === true
        );

        // ถ้าไม่มี primary ให้ใช้บัญชีแรก (bankAccounts[0])
        const selectedAccount = primaryAccount || accounts[0];

        console.log(`✅ เลือกบัญชีธนาคาร: ${selectedAccount.bankName || 'N/A'} - ${selectedAccount.accountName || 'N/A'}`);
        console.log(`📱 Account Number (AcounNumber): ${selectedAccount.accountNumber}`);

        return selectedAccount;
    } catch (error) {
        console.error('❌ Error getting primary bank account:', error);
        return null;
    }
}

module.exports = {
    getAvailableBankAccounts,
    getPrimaryBankAccount
};
