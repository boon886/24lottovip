/**
 * Max Lotto API Configuration and Helper Functions
 */

const axios = require('axios');

const apiConfig = {
    baseURL: process.env.ULTRA7_API_URL || 'https://api.ultra7.uk',
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Ultra7-LineOA/1.0.0'
    }
};

// Create axios instance
const api = axios.create(apiConfig);

// Request interceptor
api.interceptors.request.use(
    (config) => {
        console.log(`🌐 API Request: ${config.method?.toUpperCase()} ${config.url}`);
        return config;
    },
    (error) => {
        console.error('API Request Error:', error);
        return Promise.reject(error);
    }
);

// Response interceptor
api.interceptors.response.use(
    (response) => {
        console.log(`✅ API Response: ${response.status} ${response.config.url}`);
        return response;
    },
    (error) => {
        console.error('API Response Error:', {
            status: error.response?.status,
            url: error.config?.url,
            message: error.message
        });
        return Promise.reject(error);
    }
);

/**
 * Ultra7 API Helper Functions
 */
class Ultra7API {

    /**
     * Get lottery results
     */
    static async getLotteryResults(date = null) {
        try {
            const url = date ? `/lottery/results?date=${date}` : '/lottery/results/latest';
            const response = await api.get(url);
            return response.data;
        } catch (error) {
            console.error('Error fetching lottery results:', error);
            throw error;
        }
    }

    /**
     * Get user information by phone or LINE ID
     */
    static async getUserInfo(identifier, type = 'line_id') {
        try {
            const response = await api.get(`/users/info`, {
                params: { [type]: identifier }
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching user info:', error);
            throw error;
        }
    }

    /**
     * Register new user
     */
    static async registerUser(userData) {
        try {
            const response = await api.post('/users/register', userData);
            return response.data;
        } catch (error) {
            console.error('Error registering user:', error);
            throw error;
        }
    }

    /**
     * Get user's betting history
     */
    static async getUserBets(userId, limit = 10) {
        try {
            const response = await api.get(`/users/${userId}/bets`, {
                params: { limit }
            });
            return response.data;
        } catch (error) {
            console.error('Error fetching user bets:', error);
            throw error;
        }
    }

    /**
     * Place a new bet
     */
    static async placeBet(userId, betData) {
        try {
            const response = await api.post(`/users/${userId}/bets`, betData);
            return response.data;
        } catch (error) {
            console.error('Error placing bet:', error);
            throw error;
        }
    }

    /**
     * Get current lottery periods
     */
    static async getCurrentPeriods() {
        try {
            const response = await api.get('/lottery/periods/current');
            return response.data;
        } catch (error) {
            console.error('Error fetching current periods:', error);
            throw error;
        }
    }

    /**
     * Get user's credit balance
     */
    static async getUserBalance(userId) {
        try {
            const response = await api.get(`/users/${userId}/balance`);
            return response.data;
        } catch (error) {
            console.error('Error fetching user balance:', error);
            throw error;
        }
    }
}

module.exports = {
    api,
    Ultra7API
};
