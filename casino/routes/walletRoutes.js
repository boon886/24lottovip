/**
 * Wallet Routes
 */

const express = require('express');
const router = express.Router();
const walletController = require('../controllers/walletController');
const { authenticateApiKey } = require('../middleware/auth');

// Apply authentication middleware to all routes
router.use(authenticateApiKey);

// Get balance
router.get('/balance/:userId', walletController.getBalance.bind(walletController));

// Deposit
router.post('/deposit', walletController.deposit.bind(walletController));

// Withdraw
router.post('/withdraw', walletController.withdraw.bind(walletController));

// Transaction status
router.get('/transaction/:transactionId', walletController.getTransactionStatus.bind(walletController));

// Transaction history
router.get('/transactions', walletController.getTransactionHistory.bind(walletController));

// Confirm transaction
router.post('/transaction/:transactionId/confirm', walletController.confirmTransaction.bind(walletController));

module.exports = router;

