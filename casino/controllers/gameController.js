/**
 * Game Controller
 */

const gameService = require('../services/gameService');

class GameController {
    /**
     * ดึงรายการเกมทั้งหมด
     */
    async getGames(req, res) {
        try {
            const { category, provider, language } = req.query;
            const result = await gameService.getGames({ category, provider, language });
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Games retrieved successfully'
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
     * ดึงรายละเอียดเกม
     */
    async getGameDetails(req, res) {
        try {
            const { gameId } = req.params;
            const { language } = req.query;
            
            const result = await gameService.getGameDetails(gameId, language);
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Game details retrieved successfully'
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
     * เปิดเกม
     */
    async launchGame(req, res) {
        try {
            const { userId, gameId, language, currency, mode } = req.body;
            
            if (!userId || !gameId) {
                return res.status(400).json({
                    success: false,
                    message: 'userId and gameId are required'
                });
            }
            
            const result = await gameService.launchGame({
                userId,
                gameId,
                language,
                currency,
                mode
            });
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Game launched successfully'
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
     * ปิด session เกม
     */
    async closeGameSession(req, res) {
        try {
            const { sessionId } = req.params;
            
            const result = await gameService.closeGameSession(sessionId);
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Game session closed successfully'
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
     * ดึงสถานะ session
     */
    async getSessionStatus(req, res) {
        try {
            const { sessionId } = req.params;
            
            const result = await gameService.getSessionStatus(sessionId);
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Session status retrieved successfully'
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
     * ดึงรายการ providers
     */
    async getProviders(req, res) {
        try {
            const result = await gameService.getProviders();
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Providers retrieved successfully'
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

module.exports = new GameController();

