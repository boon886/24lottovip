/**
 * Wallet Service สำหรับจัดการกระเป๋าเงิน
 * Seamless Wallet Integration
 */

const apiClient = require('./apiClient');

class WalletService {
    /**
     * ดึงยอดเงินในกระเป๋า
     * @param {string} userId - ID ของผู้ใช้
     */
    async getBalance(userId) {
        return await apiClient.get(`/wallet/balance/${userId}`);
    }

    /**
     * ฝากเงินเข้ากระเป๋า
     * @param {Object} data - { userId, amount, currency, transactionId, description }
     */
    async deposit(data) {
        const {
            userId,
            amount,
            currency = 'THB',
            transactionId,
            description = 'Deposit'
        } = data;

        const requestData = {
            userId,
            amount,
            currency,
            transactionId,
            description
        };

        return await apiClient.post('/wallet/deposit', requestData);
    }

    /**
     * ถอนเงินออกจากกระเป๋า
     * @param {Object} data - { userId, amount, currency, transactionId, description }
     */
    async withdraw(data) {
        const {
            userId,
            amount,
            currency = 'THB',
            transactionId,
            description = 'Withdrawal'
        } = data;

        const requestData = {
            userId,
            amount,
            currency,
            transactionId,
            description
        };

        return await apiClient.post('/wallet/withdraw', requestData);
    }

    /**
     * ตรวจสอบสถานะ transaction
     * @param {string} transactionId - Transaction ID
     */
    async getTransactionStatus(transactionId) {
        return await apiClient.get(`/wallet/transaction/${transactionId}`);
    }

    /**
     * ดึงประวัติการทำธุรกรรม
     * @param {Object} params - { userId, startDate, endDate, limit, offset }
     */
    async getTransactionHistory(params = {}) {
        return await apiClient.get('/wallet/transactions', params);
    }

    /**
     * ยืนยัน transaction (สำหรับระบบ callback)
     * @param {string} transactionId - Transaction ID
     * @param {string} status - success หรือ failed
     */
    async confirmTransaction(transactionId, status) {
        return await apiClient.post(`/wallet/transaction/${transactionId}/confirm`, {
            status
        });
    }
}

module.exports = new WalletService();

