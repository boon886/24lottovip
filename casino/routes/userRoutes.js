/**
 * User Routes
 */

const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateApiKey } = require('../middleware/auth');

// Login route (no auth required)
router.post('/login', userController.login.bind(userController));

// All other routes require authentication
router.use(authenticateApiKey);

// Get all users
router.get('/', userController.getUsers.bind(userController));

// Create user
router.post('/', userController.createUser.bind(userController));

// Get user
router.get('/:userId', userController.getUser.bind(userController));

// Update user
router.put('/:userId', userController.updateUser.bind(userController));

// Delete user
router.delete('/:userId', userController.deleteUser.bind(userController));

// User status
router.get('/:userId/status', userController.getUserStatus.bind(userController));

// Logout
router.post('/:userId/logout', userController.logout.bind(userController));

module.exports = router;

