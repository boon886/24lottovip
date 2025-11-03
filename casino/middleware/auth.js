/**
 * Authentication Middleware สำหรับ AMBSuperAPI
 * ใช้ Basic Authentication หรือ API Key
 */

const config = require('../config/config');

/**
 * Middleware สำหรับตรวจสอบ API Key
 */
function authenticateApiKey(req, res, next) {
    const apiKey = req.headers['x-api-key'] || req.headers['authorization'];
    
    if (!apiKey) {
        return res.status(401).json({
            success: false,
            message: 'API Key is required',
            error: 'Missing API Key in headers'
        });
    }

    // ตรวจสอบ API Key
    const providedKey = apiKey.replace('Bearer ', '').replace('ApiKey ', '');
    
    if (providedKey !== config.api.apiKey && providedKey !== config.api.apiSecret) {
        return res.status(401).json({
            success: false,
            message: 'Invalid API Key',
            error: 'Authentication failed'
        });
    }

    // เก็บ API Key ใน request object
    req.apiKey = providedKey;
    next();
}

/**
 * Middleware สำหรับ Basic Authentication
 */
function basicAuth(req, res, next) {
    const authHeader = req.headers['authorization'];
    
    if (!authHeader || !authHeader.startsWith('Basic ')) {
        return res.status(401).json({
            success: false,
            message: 'Basic Authentication required',
            error: 'Missing Authorization header'
        });
    }

    // ในระบบจริงควร decode และตรวจสอบ username/password
    next();
}

/**
 * Middleware สำหรับสร้าง Authorization header สำหรับเรียก AMBSuperAPI
 * ตามเอกสาร: Authorization: Basic Base64(agent_username:x-api-key)
 */
function createAuthHeaders(agentUsername, apiKey) {
    if (!agentUsername || !apiKey) {
        throw new Error('agentUsername and apiKey are required');
    }
    
    // ตามเอกสาร AMBSuperAPI: Base64(agent_username:x-api-key)
    const credentials = Buffer.from(`${agentUsername}:${apiKey}`).toString('base64');
    
    return {
        'Authorization': `Basic ${credentials}`,
        'Content-Type': 'application/json'
    };
}

module.exports = {
    authenticateApiKey,
    basicAuth,
    createAuthHeaders
};

