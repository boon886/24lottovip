const express = require('express');
const router = express.Router();
const chatMessagesController = require('../controllers/chatMessagesController');

// GET /api/chat-messages - ดึงประวัติการสนทนา
router.get('/', chatMessagesController.getChatMessages);

// GET /api/chat-messages/stats - ดึงสถิติการสนทนา
router.get('/stats', chatMessagesController.getChatStats);

module.exports = router;

