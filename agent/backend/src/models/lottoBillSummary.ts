import { HydratedDocument, ObjectId, Schema, Model, model } from 'mongoose';

// ตาม LotteryBillSummaryNew.js - name เป็น object ไม่ใช่ array
type ILottoBillSummaryName = {
  th: string
  en: string
}

// ตาม LotteryBillSummaryNew.js - keep อยู่ที่ lottobills level ไม่ใช่ detail
type ILottoBillSummaryKeep = {
  userId: ObjectId
  bet_keep: number
  bet_discount: number
  bet_refund: number
  bet_receive: number
  payRate: number
  order: number
}

export type ILottoBillSummaryBill = {
  lottoBillId: ObjectId
  buyer: ObjectId
  betTotal: number
  betResult: number
  betDiscount: number
  betRefund: number
  status: 'open' | 'closed'
  createdAt: Date
  note: string
  keep: ILottoBillSummaryKeep[]
}

export type ILottoBillSummary = {
  lottoId: ObjectId
  lottoPeriodId: ObjectId
  name: ILottoBillSummaryName
  status: 'open' | 'closed'
  lottobills: ILottoBillSummaryBill[]
  createdAt?: Date
  updatedAt?: Date
}

export type ILottoBillSummaryDoc = HydratedDocument<ILottoBillSummary>

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type TLottoBillSummaryDocModel = Model<ILottoBillSummary, {}, {}, {}, ILottoBillSummaryDoc>

// ตาม LotteryBillSummaryNew.js - keep schema
const lottoBillSummaryKeepSchema = new Schema({
  userId: {
    type: Schema.Types.ObjectId,
    ref: "users",
    required: true
  },
  bet_keep: {
    type: Number,
    default: 0
  },
  bet_discount: {
    type: Number,
    default: 0
  },
  bet_refund: {
    type: Number,
    default: 0
  },
  bet_receive: {
    type: Number,
    default: 0
  },
  payRate: {
    type: Number,
    default: 0
  },
  order: {
    type: Number,
    default: 0
  }
})

// ตาม LotteryBillSummaryNew.js - lottobills schema
const lottoBillSummaryBillSchema = new Schema({
  lottoBillId: {
    type: Schema.Types.ObjectId,
    ref: "lotto_bills",
    required: true
  },
  buyer: {
    type: Schema.Types.ObjectId,
    ref: "users",
    required: true
  },
  betTotal: {
    type: Number,
    default: 0
  },
  betResult: {
    type: Number,
    default: 0
  },
  betDiscount: {
    type: Number,
    default: 0
  },
  betRefund: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['open', 'closed'],
    default: 'open'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  note: {
    type: String,
    default: ''
  },
  keep: [lottoBillSummaryKeepSchema]
})

// ตาม LotteryBillSummaryNew.js - main schema
const lottoBillSummarySchema = new Schema<ILottoBillSummary, TLottoBillSummaryDocModel>({
  lottoPeriodId: {
    type: Schema.Types.ObjectId,
    ref: "lotto_periods",
    required: true,
    index: true,
    unique: true
  },
  lottoId: {
    type: Schema.Types.ObjectId,
    ref: "lottos",
    required: true,
    index: true
  },
  name: {
    th: {
      type: String,
      default: ''
    },
    en: {
      type: String,
      default: ''
    }
  },
  status: {
    type: String,
    enum: ['open', 'closed'],
    default: 'open',
    index: true
  },
  lottobills: [lottoBillSummaryBillSchema]
}, {
  timestamps: true,
  collection: 'lotto_billsumaries'
})

// Indexes ตาม LotteryBillSummaryNew.js
lottoBillSummarySchema.index({ lottoId: 1, status: 1 })
lottoBillSummarySchema.index({ createdAt: -1 })

export const LottoBillSummary = model<ILottoBillSummary, TLottoBillSummaryDocModel>('lotto_billsumaries', lottoBillSummarySchema)

export default LottoBillSummary

// export async function serializeLottoBill(bill: ILottoBillDoc) {
//   const user = await User.findById(bill.userId)

//   return {
//     id: bill._id,
//     lottoId: bill.lottoId,
//     lottoPeriodId: bill.lottoPeriodId,
//     userId: bill.userId,
//     lottoname: bill.lottoname,
//     betTotal: bill.betTotal,
//     betResult: bill.betResult,
//     betDiscount: bill.betDiscount,
//     betRefund: bill.betRefund,
//     status: bill.status,
//     createdAt: bill.createdAt,
//     note: bill.note,
//     user: user ? await serializeUser(user) : null
//   }
// }

// export function serializeLottoBills(bills: ILottoBillDoc[]) {
//   return Promise.all(bills.map(serializeLottoBill))
// }
