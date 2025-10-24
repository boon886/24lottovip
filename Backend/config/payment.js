const dotenv = require('dotenv');

dotenv.config();

const paymentConfig = {
    baseURL: process.env.PAYMENT_BASE_URL || 'https://api.bibbyx.com',
    apiKey: process.env.PAYMENT_API_KEY || '703299b0-e2d4-49fc-a29a-c70aa208c6da',
    secretKey: process.env.PAYMENT_SECRET_KEY || 'e0c17e3d-0912-4ed0-93e9-84ad2d80f7fa'
};

module.exports = paymentConfig;






