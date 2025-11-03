/**
 * Transfer Service สำหรับจัดการการโอนเงิน
 * Transfer Wallet System
 */

const apiClient = require('./apiClient');

class TransferService {
    /**
     * โอนเงินระหว่าง wallets
     * @param {Object} data - { fromUserId, toUserId, amount, currency, transactionId, description }
     */
    async transfer(data) {
        const {
            fromUserId,
            toUserId,
            amount,
            currency = 'THB',
            transactionId,
            description = 'Transfer'
        } = data;

        const requestData = {
            fromUserId,
            toUserId,
            amount,
            currency,
            transactionId,
            description
        };

        return await apiClient.post('/transfer', requestData);
    }

    /**
     * ตรวจสอบสถานะการโอนเงิน
     * @param {string} transactionId - Transaction ID
     */
    async getTransferStatus(transactionId) {
        return await apiClient.get(`/transfer/${transactionId}`);
    }

    /**
     * ดึงประวัติการโอนเงิน
     * @param {Object} params - { userId, startDate, endDate, limit, offset, type }
     */
    async getTransferHistory(params = {}) {
        return await apiClient.get('/transfer/history', params);
    }

    /**
     * ยกเลิกการโอนเงิน (ถ้าสามารถทำได้)
     * @param {string} transactionId - Transaction ID
     */
    async cancelTransfer(transactionId) {
        return await apiClient.post(`/transfer/${transactionId}/cancel`);
    }
}

module.exports = new TransferService();

