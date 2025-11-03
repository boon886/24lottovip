/**
 * Transfer Controller
 */

const transferService = require('../services/transferService');

class TransferController {
    /**
     * โอนเงิน
     */
    async transfer(req, res) {
        try {
            const { fromUserId, toUserId, amount, currency, transactionId, description } = req.body;
            
            if (!fromUserId || !toUserId || !amount || !transactionId) {
                return res.status(400).json({
                    success: false,
                    message: 'fromUserId, toUserId, amount, and transactionId are required'
                });
            }
            
            const result = await transferService.transfer({
                fromUserId,
                toUserId,
                amount,
                currency,
                transactionId,
                description
            });
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Transfer successful'
                });
            } else {
                return res.status(result.status || 400).json({
                    success: false,
                    error: result.error,
                    message: result.message
                });
            }
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message,
                message: 'Internal server error'
            });
        }
    }

    /**
     * ตรวจสอบสถานะการโอนเงิน
     */
    async getTransferStatus(req, res) {
        try {
            const { transactionId } = req.params;
            
            const result = await transferService.getTransferStatus(transactionId);
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Transfer status retrieved successfully'
                });
            } else {
                return res.status(result.status || 404).json({
                    success: false,
                    error: result.error,
                    message: result.message
                });
            }
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message,
                message: 'Internal server error'
            });
        }
    }

    /**
     * ดึงประวัติการโอนเงิน
     */
    async getTransferHistory(req, res) {
        try {
            const { userId, startDate, endDate, limit, offset, type } = req.query;
            
            const result = await transferService.getTransferHistory({
                userId,
                startDate,
                endDate,
                limit,
                offset,
                type
            });
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Transfer history retrieved successfully'
                });
            } else {
                return res.status(result.status || 400).json({
                    success: false,
                    error: result.error,
                    message: result.message
                });
            }
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message,
                message: 'Internal server error'
            });
        }
    }

    /**
     * ยกเลิกการโอนเงิน
     */
    async cancelTransfer(req, res) {
        try {
            const { transactionId } = req.params;
            
            const result = await transferService.cancelTransfer(transactionId);
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Transfer cancelled successfully'
                });
            } else {
                return res.status(result.status || 400).json({
                    success: false,
                    error: result.error,
                    message: result.message
                });
            }
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message,
                message: 'Internal server error'
            });
        }
    }
}

module.exports = new TransferController();

