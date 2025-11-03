require('dotenv').config();

module.exports = {
    api: {
        baseUrl: process.env.AMB_API_BASE_URL || 'https://api.hentory.io',
        agentUsername: process.env.AMB_AGENT_USERNAME || '',
        apiKey: process.env.AMB_API_KEY || ''
    },
    server: {
        port: process.env.PORT || 3005,
        env: process.env.NODE_ENV || 'development'
    },
    default: {
        language: process.env.DEFAULT_LANGUAGE || 'th',
        currency: process.env.DEFAULT_CURRENCY || 'THB'
    }
};

