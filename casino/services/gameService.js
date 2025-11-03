/**
 * Game Service สำหรับจัดการเกมคาสิโน
 * - เกมสล็อต
 * - เกมโต๊ะ
 * - Live Casino
 */

const apiClient = require('./apiClient');

class GameService {
    /**
     * ดึงรายการเกมทั้งหมด
     * @param {Object} params - { category, provider, language }
     */
    async getGames(params = {}) {
        return await apiClient.get('/games', params);
    }

    /**
     * ดึงรายละเอียดเกมตาม ID
     * @param {string} gameId - ID ของเกม
     * @param {string} language - ภาษา (default: th)
     */
    async getGameDetails(gameId, language = 'th') {
        return await apiClient.get(`/games/${gameId}`, { language });
    }

    /**
     * ดึงเกมตามหมวดหมู่
     * @param {string} category - slots, table, live
     */
    async getGamesByCategory(category) {
        return await apiClient.get('/games', { category });
    }

    /**
     * ดึงเกมตาม provider
     * @param {string} provider - ชื่อ provider
     */
    async getGamesByProvider(provider) {
        return await apiClient.get('/games', { provider });
    }

    /**
     * เปิดเกม (Game Launcher)
     * สร้าง session สำหรับเล่นเกม
     * @param {Object} data - { userId, gameId, language, currency, mode }
     */
    async launchGame(data) {
        const {
            userId,
            gameId,
            language = 'th',
            currency = 'THB',
            mode = 'real' // real หรือ demo
        } = data;

        const requestData = {
            userId,
            gameId,
            language,
            currency,
            mode
        };

        return await apiClient.post('/games/launch', requestData);
    }

    /**
     * ปิด session เกม
     * @param {string} sessionId - Session ID จาก launchGame
     */
    async closeGameSession(sessionId) {
        return await apiClient.post(`/games/session/${sessionId}/close`);
    }

    /**
     * ดึงสถานะ session
     * @param {string} sessionId - Session ID
     */
    async getSessionStatus(sessionId) {
        return await apiClient.get(`/games/session/${sessionId}`);
    }

    /**
     * ดึงรายการ providers
     */
    async getProviders() {
        return await apiClient.get('/games/providers');
    }
}

module.exports = new GameService();

