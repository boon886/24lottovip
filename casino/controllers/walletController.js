/**
 * Wallet Controller
 */

const walletService = require('../services/walletService');

class WalletController {
    /**
     * ดึงยอดเงินในกระเป๋า
     */
    async getBalance(req, res) {
        try {
            const { userId } = req.params;
            
            if (!userId) {
                return res.status(400).json({
                    success: false,
                    message: 'userId is required'
                });
            }
            
            const result = await walletService.getBalance(userId);
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Balance retrieved successfully'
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
     * ฝากเงิน
     */
    async deposit(req, res) {
        try {
            const { userId, amount, currency, transactionId, description } = req.body;
            
            if (!userId || !amount || !transactionId) {
                return res.status(400).json({
                    success: false,
                    message: 'userId, amount, and transactionId are required'
                });
            }
            
            const result = await walletService.deposit({
                userId,
                amount,
                currency,
                transactionId,
                description
            });
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Deposit successful'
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
     * ถอนเงิน
     */
    async withdraw(req, res) {
        try {
            const { userId, amount, currency, transactionId, description } = req.body;
            
            if (!userId || !amount || !transactionId) {
                return res.status(400).json({
                    success: false,
                    message: 'userId, amount, and transactionId are required'
                });
            }
            
            const result = await walletService.withdraw({
                userId,
                amount,
                currency,
                transactionId,
                description
            });
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Withdrawal successful'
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
     * ตรวจสอบสถานะ transaction
     */
    async getTransactionStatus(req, res) {
        try {
            const { transactionId } = req.params;
            
            const result = await walletService.getTransactionStatus(transactionId);
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Transaction status retrieved successfully'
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
     * ดึงประวัติการทำธุรกรรม
     */
    async getTransactionHistory(req, res) {
        try {
            const { userId, startDate, endDate, limit, offset } = req.query;
            
            const result = await walletService.getTransactionHistory({
                userId,
                startDate,
                endDate,
                limit,
                offset
            });
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Transaction history retrieved successfully'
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
     * ยืนยัน transaction
     */
    async confirmTransaction(req, res) {
        try {
            const { transactionId } = req.params;
            const { status } = req.body;
            
            if (!status || !['success', 'failed'].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: 'status must be "success" or "failed"'
                });
            }
            
            const result = await walletService.confirmTransaction(transactionId, status);
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Transaction confirmed successfully'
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

module.exports = new WalletController();

