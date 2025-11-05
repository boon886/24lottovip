const axios = require('axios');
const { createHmac } = require('crypto');
require('dotenv').config();

const LEO_BASE_URL = process.env.LEOPAY_BASE_URL || 'https://api.leopay.info';



function getLeoEnv() {
    const clientId = process.env.LEOPAY_CLIENT_ID || 'b4bd43d1695f2cd98121d84e1991f19d';
    const clientSecret = process.env.LEOPAY_CLIENT_SECRET || '146a6bbc7c223291ff1dbea2be1665d024e6d4ac9c908fb2e756f2a52093f64e';
    const missing = [];
    if (!clientId) missing.push('LEOPAY_CLIENT_ID');
    if (!clientSecret) missing.push('LEOPAY_CLIENT_SECRET');
    if (missing.length) {
        throw new Error(`Missing ${missing.join(', ')} in environment`);
    }
    return { clientId, clientSecret };
}

function generateSignature({ clientId, clientSecret, timestampSeconds, requestBodyString, queryString }) {
    const combinedString = [
        clientId,
        timestampSeconds,
        requestBodyString || '{}',
        queryString || ''
    ].join('|');
    return createHmac('sha256', clientSecret).update(combinedString).digest('hex');
}

async function createCustomer(payload) {


    console.log("getLeoEnv--->", getLeoEnv());

    const { clientId, clientSecret } = getLeoEnv();
    const url = `${LEO_BASE_URL}/api/v1/client/customer`;
    const timestampSeconds = Math.floor(Date.now() / 1000);
    const requestBodyString = JSON.stringify(payload || {});
    const queryString = '';
    const signature = generateSignature({
        clientId,
        clientSecret,
        timestampSeconds,
        requestBodyString,
        queryString
    });

    console.log("signature--->", signature);

    const headers = {
        accept: 'application/json',
        'x-client-id': clientId,
        'x-signature': signature,
        'x-timestamp': timestampSeconds,
        'Content-Type': 'application/json'
    };
    console.log("headers--->", headers);

    const response = await axios.post(url, payload, { headers, timeout: 15000 });
    console.log("response--->", response.data);
    return response.data;
}

module.exports = { createCustomer };

async function createDeposit(payload) {
    const { clientId, clientSecret } = getLeoEnv();
    const url = `${LEO_BASE_URL}/api/v1/client/tx/deposit`;
    const timestampSeconds = Math.floor(Date.now() / 1000);
    const requestBodyString = JSON.stringify(payload || {});
    const queryString = '';
    const signature = generateSignature({
        clientId,
        clientSecret,
        timestampSeconds,
        requestBodyString,
        queryString
    });

    const headers = {
        accept: 'application/json',
        'x-client-id': clientId,
        'x-signature': signature,
        'x-timestamp': timestampSeconds,
        'Content-Type': 'application/json'
    };

    const response = await axios.post(url, payload, { headers, timeout: 20000 });
    return response.data;
}

module.exports.createDeposit = createDeposit;


