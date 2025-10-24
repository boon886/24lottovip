import { HydratedDocument, ObjectId, Schema, Model, model } from 'mongoose';
import type { NameObject } from '../utils/name';

type ILottoBillSummaryBillDetailKeep = {
  userId: ObjectId
  bet_keep: number
  bet_discount: number
  bet_refund: number
  bet_receive: number
  payRate: number
  order: number
}

export type ILottoBillSummaryBillDetail = {
  typeofbet: string
  betnumber: string
  price: number
  payRate: number
  discount: number
  result: number
  refund: number
  remark: string
  keep: ILottoBillSummaryBillDetailKeep[]
}

export type ILottoBillSummaryBill = {
  lottoBillId: ObjectId
  buyer: ObjectId
  betTotal: number
  betResult: number
  betDiscount: number
  betRefund: number
  status: string
  createdAt: Date
  detail: ILottoBillSummaryBillDetail[]
  note: string
}

export type ILottoBillSummary = {
  lottoId: ObjectId
  lottoPeriodId: ObjectId
  name: NameObject[]
  status: string
  lottobills: ILottoBillSummaryBill[]
}

export type ILottoBillSummaryDoc = HydratedDocument<ILottoBillSummary>

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type TLottoBillSummaryDocModel = Model<ILottoBillSummary, {}, {}, {}, ILottoBillSummaryDoc>

const lottoBillSummaryBillDetailKeepSchema = new Schema({
  userId: { type: Schema.Types.ObjectId },
  bet_keep: { type: Number },
  bet_discount: { type: Number },
  bet_refund: { type: Number },
  bet_receive: { type: Number },
  payRate: { type: Number },
  order: { type: Number },
})

const lottoBillSummaryBillDetailSchema = new Schema({
  typeofbet: { type: String },
  betnumber: { type: String },
  price: { type: Number },
  payRate: { type: Number },
  discount: { type: Number },
  result: { type: Number },
  refund: { type: Number },
  remark: { type: String },
  keep: [lottoBillSummaryBillDetailKeepSchema],
})

const lottoBillSummaryBillSchema = new Schema({
  lottoBillId: { type: Schema.Types.ObjectId },
  buyer: { type: Schema.Types.ObjectId },
  betTotal: { type: Number },
  betResult: { type: Number },
  betDiscount: { type: Number },
  betRefund: { type: Number },
  status: { type: String },
  createdAt: { type: Date },
  detail: [lottoBillSummaryBillDetailSchema],
})

const lottoBillSummarySchema = new Schema<ILottoBillSummary, TLottoBillSummaryDocModel>({
  lottoId: { type: Schema.Types.ObjectId, required: true, index: true },
  lottoPeriodId: { type: Schema.Types.ObjectId, required: true, index: true },
  name: [{
    th: { type: String, default: '' },
    en: { type: String, default: '' },
  }],
  status: { type: String },
  lottobills: [lottoBillSummaryBillSchema],
})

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
