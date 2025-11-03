/**
 * Transfer Routes
 */

const express = require('express');
const router = express.Router();
const transferController = require('../controllers/transferController');
const { authenticateApiKey } = require('../middleware/auth');

// Apply authentication middleware to all routes
router.use(authenticateApiKey);

// Transfer money
router.post('/', transferController.transfer.bind(transferController));

// Get transfer status
router.get('/:transactionId', transferController.getTransferStatus.bind(transferController));

// Get transfer history
router.get('/history/list', transferController.getTransferHistory.bind(transferController));

// Cancel transfer
router.post('/:transactionId/cancel', transferController.cancelTransfer.bind(transferController));

module.exports = router;

