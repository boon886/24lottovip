const mongoose = require('mongoose');

const PaymentTransactionSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        type: { type: String, enum: ['deposit', 'withdraw'], required: true, default: 'deposit' },
        provider: { type: String, default: 'bibbyx' },
        amount: { type: Number, required: true },
        fee: { type: Number, default: 0 },
        netAmount: { type: Number, default: 0 },

        // External IDs
        reference: { type: String, required: true, unique: true },
        transactionId: { type: String },

        // Status lifecycle
        status: { type: String, enum: ['pending', 'success', 'failed', 'expired'], default: 'pending', index: true },
        statusHistory: [
            {
                status: { type: String },
                note: { type: String },
                at: { type: Date, default: Date.now }
            }
        ],

        // Payment data
        qrcode: { type: String },
        bank: {
            name: { type: String },
            shortCode: { type: String },
            code: { type: String }
        },
        bankName: { type: String },
        bankNumber: { type: String },
        bankCode: { type: String },

        // Control fields
        expiresAt: { type: Date },
        creditedAt: { type: Date },

        // Raw payloads for debugging/audit
        rawCreateRequest: { type: Object },
        rawCreateResponse: { type: Object },
        rawCallback: { type: Object }
    },
    { timestamps: true }
);

PaymentTransactionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('PaymentTransaction', PaymentTransactionSchema);













