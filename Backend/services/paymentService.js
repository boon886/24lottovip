const axios = require('axios');
const jwt = require('jsonwebtoken');
const paymentConfig = require('../config/payment');

function createSignatrue(payload) {
    // สร้าง JWT จาก payload ทั้งก้อน ตามสเปคที่ให้มา
    // ระวังสะกดฟิลด์ว่า signatrue ให้ตรงเอกสาร
    return jwt.sign(payload, paymentConfig.secretKey, { algorithm: 'HS256' });
}

function withAuthHeaders() {
    return {
        'Content-Type': 'application/json',
        'x-api-key': paymentConfig.apiKey
    };
}

async function getBalance() {
    const url = `${paymentConfig.baseURL}/api/v1/mc/balance`;
    const res = await axios.post(url, {}, { headers: withAuthHeaders() });
    return res.data;
}

async function createPayin(payload) {
    const url = `${paymentConfig.baseURL}/api/v1/mc/payin`;
    const basePayload = {
        amount: payload.amount,
        bankNumber: payload.bankNumber,
        bankName: payload.bankName,
        bankCode: payload.bankCode,
        callbackUrl: payload.callbackUrl,
        reference: payload.reference
    };
    const signatrue = createSignatrue(basePayload);
    const body = { ...basePayload, signatrue };
    const res = await axios.post(url, body, { headers: withAuthHeaders() });
    return res.data;
}

async function createPayout(payload) {
    const url = `${paymentConfig.baseURL}/api/v1/mc/payout`;
    const basePayload = {
        amount: payload.amount,
        bankNumber: payload.bankNumber,
        bankName: payload.bankName,
        bankCode: payload.bankCode,
        callbackUrl: payload.callbackUrl,
        reference: payload.reference
    };
    const signatrue = createSignatrue(basePayload);
    const body = { ...basePayload, signatrue };

    const res = await axios.post(url, body, { headers: withAuthHeaders() });
    return res.data;
}

async function getTransactions(payload) {
    const url = `${paymentConfig.baseURL}/api/v1/mc/transaction`;
    const basePayload = {
        startDate: payload.startDate,
        endDate: payload.endDate
    };
    const signatrue = createSignatrue(basePayload);
    const body = { ...basePayload, signatrue };
    // เอกสารระบุ GET + Body ซึ่งผิดปกติ แต่ทำตามสเปค
    const res = await axios.get(url, { headers: withAuthHeaders(), data: body });
    return res.data;
}

module.exports = {
    createSignatrue,
    getBalance,
    createPayin,
    createPayout,
    getTransactions
};






