/**
 * Game Routes
 */

const express = require('express');
const router = express.Router();
const gameController = require('../controllers/gameController');
const { authenticateApiKey } = require('../middleware/auth');

// Apply authentication middleware to all routes
router.use(authenticateApiKey);

// Get all games
router.get('/', gameController.getGames.bind(gameController));

// Get game details
router.get('/:gameId', gameController.getGameDetails.bind(gameController));

// Launch game
router.post('/launch', gameController.launchGame.bind(gameController));

// Get providers
router.get('/providers/list', gameController.getProviders.bind(gameController));

// Session management
router.get('/session/:sessionId', gameController.getSessionStatus.bind(gameController));
router.post('/session/:sessionId/close', gameController.closeGameSession.bind(gameController));

module.exports = router;

