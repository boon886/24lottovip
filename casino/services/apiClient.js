/**
 * API Client สำหรับเรียก AMBSuperAPI
 * ใช้ axios สำหรับ HTTP requests
 */

const axios = require('axios');
const config = require('../config/config');
const { createAuthHeaders } = require('../middleware/auth');

class ApiClient {
    constructor() {
        this.baseURL = config.api.baseUrl;
        this.agentUsername = config.api.agentUsername;
        this.apiKey = config.api.apiKey;
        this.defaultHeaders = createAuthHeaders(this.agentUsername, this.apiKey);
        this.defaultLanguage = config.default.language;
        this.defaultCurrency = config.default.currency;
    }

    /**
     * สร้าง headers สำหรับ request
     */
    getHeaders(customHeaders = {}) {
        return {
            ...this.defaultHeaders,
            ...customHeaders
        };
    }

    /**
     * GET request
     */
    async get(endpoint, params = {}, customHeaders = {}) {
        try {
            const response = await axios.get(`${this.baseURL}${endpoint}`, {
                headers: this.getHeaders(customHeaders),
                params: params
            });
            return {
                success: true,
                data: response.data,
                status: response.status
            };
        } catch (error) {
            return this.handleError(error);
        }
    }

    /**
     * POST request
     */
    async post(endpoint, data = {}, customHeaders = {}) {
        try {
            const response = await axios.post(`${this.baseURL}${endpoint}`, data, {
                headers: this.getHeaders(customHeaders)
            });
            return {
                success: true,
                data: response.data,
                status: response.status
            };
        } catch (error) {
            return this.handleError(error);
        }
    }

    /**
     * PUT request
     */
    async put(endpoint, data = {}, customHeaders = {}) {
        try {
            const response = await axios.put(`${this.baseURL}${endpoint}`, data, {
                headers: this.getHeaders(customHeaders)
            });
            return {
                success: true,
                data: response.data,
                status: response.status
            };
        } catch (error) {
            return this.handleError(error);
        }
    }

    /**
     * DELETE request
     */
    async delete(endpoint, customHeaders = {}) {
        try {
            const response = await axios.delete(`${this.baseURL}${endpoint}`, {
                headers: this.getHeaders(customHeaders)
            });
            return {
                success: true,
                data: response.data,
                status: response.status
            };
        } catch (error) {
            return this.handleError(error);
        }
    }

    /**
     * จัดการ errors
     */
    handleError(error) {
        if (error.response) {
            // Server responded with error
            return {
                success: false,
                error: error.response.data || error.message,
                status: error.response.status,
                message: error.response.data?.message || 'API request failed'
            };
        } else if (error.request) {
            // Request was made but no response received
            return {
                success: false,
                error: 'No response from server',
                message: 'Network error or server unavailable'
            };
        } else {
            // Error in request setup
            return {
                success: false,
                error: error.message,
                message: 'Request setup error'
            };
        }
    }
}

module.exports = new ApiClient();

