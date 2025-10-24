const mongoose = require('mongoose');

const userCreditSchema = new mongoose.Schema({
    actor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users'
    },
    actorUsername: String,
    target: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'users'
    },
    lottoBillId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'lotto_bills'
    },
    lottoname: Object,
    targetUsername: String,
    old_credit: Number,
    new_credit: Number,
    change_credit: Number,
    note: String,
    timestamp: Date,
    transaction_type: {
        type: String,
        enum: ['deposit', 'withdraw', 'betting', 'win', 'adjustment', 'admin_deposit', 'admin_withdraw'],
        default: 'adjustment'
    },
    withdrawal: {
        method: {
            type: String,
            enum: ['bank', 'truewallet', 'crypto', 'peer2pay', 'credit']
        },
        amount: { type: Number, default: 0 },
        bankName: { type: String, default: '' },
        accountNumber: { type: String, default: '' },
        accountName: { type: String, default: '' },
        bankAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'user_bank_accounts' },
        phoneNumber: { type: String, default: '' },
        walletAddress: { type: String, default: '' },
        network: { type: String, default: '' },
        currency: { type: String, default: '' },
        reference: { type: String, default: '' },
        fee: { type: Number, default: 0 },
        netAmount: { type: Number, default: 0 },
        status: {
            type: String,
            enum: ['pending', 'processing', 'success', 'cancelled', 'failed'],
            default: 'pending',
            index: true
        }
    }
}, {
    timestamps: true,
    collection: 'user_credit_histories'
});

// Indexes for better querying
userCreditSchema.index({ transaction_type: 1, timestamp: -1 });
userCreditSchema.index({ 'withdrawal.status': 1, timestamp: -1 });
userCreditSchema.index({ 'withdrawal.reference': 1 }, { sparse: true });

module.exports = mongoose.model('UserCredit', userCreditSchema); 