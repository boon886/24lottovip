const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// POST /api/auth/login - User login
router.post('/login', authController.login);

// POST /api/auth/verify - Verify JWT token
router.post('/verify', authController.verify);

// POST /api/auth/refresh - Refresh JWT token
router.post('/refresh', authController.refresh);

module.exports = router;



