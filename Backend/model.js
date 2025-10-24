
// =================================================================================
// สร้าง Schema และ Model
const lottoDialySchema = new mongoose.Schema({
    lottoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "lottos",
    },
    name: Array,
    round: Number,
    status: String,
    openAt: Date,
    closeAt: Date,
    result: {},
});

const Lottodialy = mongoose.model("lotto_periods", lottoDialySchema);

//==================================================================================


//------------------------------------------------------------
const lottoSchema = new mongoose.Schema({
    name: Array,
    timeopen: String,
    timeclose: String,
    interval: String,
    sortOrder: Number,
    createdAt: String,
    updatedAt: String,
    updateBy: String,
});

const Lotto = mongoose.model("lottos", lottoSchema);

//------------------------------------------------------------
const userSchema = new mongoose.Schema({
    id: String,
    name: String,
    username: String,
    parent: String,
    type: String,
    status: String,
    totalCredit: Number,
    shareRates: [
        {
            lottoId: String,
            enabled: Boolean,
            receive_rate: Number,
            keep_rate: Number,
            downline_rate: Number,
        },
    ],
});
const User = mongoose.model("users", userSchema);
//------------------------------------------------------------
const lottobillSchema = new mongoose.Schema({
    lottoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "lottos",
    },
    lottoPeriodId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "lotto_periods",
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
    },
    lottoname: Array,
    betTotal: Number,
    betResult: Number,
    betDiscount: Number,
    betRefund: Number,
    status: String,
    createdAt: Date,
    note: String,
});
const Lottobill = mongoose.model("lotto_bills", lottobillSchema);
//------------------------------------------------------------
const lottobilldetailSchema = new mongoose.Schema({
    lottoBillId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "lotto_bills",
    },
    lottoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "lottos",
    },
    lottoPeriodId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "lotto_periods",
    },
    typeofbet: String,
    betnumber: String,
    price: Number,
    payRate: Number,
    discount: Number,
    result: Number,
    refund: Number,
    remark: String,
});

const Lottobilldetail = mongoose.model(
    "lotto_billdetails",
    lottobilldetailSchema
);
//------------------------------------------------------------
const lottobillkeepSchema = new mongoose.Schema({
    lottoBillDetailId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "lotto_billsdetails",
    },
    lottoBillId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "lotto_bills",
    },
    lottoPeriodId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "lotto_periods",
    },
    lottoId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "lottos",
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
    },
    betnumber: String,
    bet_keep: Number,
    bet_discount: Number,
    bet_refund: Number,
    bet_receive: Number,
    order: Number,
});
const Lottobillkeep = mongoose.model("lotto_billkeeps", lottobillkeepSchema);
//------------------------------------------------------------
const usercreditSchema = new mongoose.Schema({
    actor: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
    },
    actorUsername: String,
    target: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users",
    },
    lottoBillId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "lotto_bills",
    },
    lottoname: Array,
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
        amount: Number,
        bankName: String,
        accountNumber: String,
        accountName: String,
        bankAccountId: { type: mongoose.Schema.Types.ObjectId, ref: 'user_bank_accounts' },
        phoneNumber: String,
        walletAddress: String,
        network: String,
        currency: String,
        reference: String,
        fee: Number,
        netAmount: Number,
        status: {
            type: String,
            enum: ['pending', 'processing', 'success', 'cancelled', 'failed']
        }
    }
});
const Usercredit = mongoose.model("user_credit_histories", usercreditSchema);