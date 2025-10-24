import { HydratedDocument, ObjectId, Schema, Model, model } from 'mongoose';
import User, { serializeUser } from './user';
import type { NameObject } from '../utils/name';

export enum LottoBillStatus {
  DRAFT = 'draft',
  OPEN = 'open',
  CLOSED = 'closed',
  REWARD = 'reward',
  CANCEL = 'cancel',
}

export interface ILottoBill {
  lottoId: ObjectId
  lottoPeriodId: ObjectId
  userId: ObjectId
  lottoname: NameObject[]
  betTotal: number
  betResult: number
  betDiscount: number
  betRefund: number
  status: LottoBillStatus
  createdAt: Date
  note: string
}

export type ILottoBillDoc = HydratedDocument<ILottoBill>

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type TLottoBillDocModel = Model<ILottoBill, {}, {}, {}, ILottoBillDoc>

const lottoBillSchema = new Schema<ILottoBill, TLottoBillDocModel>({
  lottoId: { type: Schema.Types.ObjectId, required: true, index: true },
  lottoPeriodId: { type: Schema.Types.ObjectId, required: true, index: true },
  userId: { type: Schema.Types.ObjectId, required: true, index: true },
  lottoname: {
    th: { type: String, default: '' },
    en: { type: String, default: '' },
  },
  betTotal: { type: Number, default: 0 },
  betResult: { type: Number, default: 0 },
  betDiscount: { type: Number, default: 0 },
  betRefund: { type: Number, default: 0 },
  status: { type: String },
  createdAt: { type: Date, default: Date.now },
  note: { type: String, default: '' },
})

export const LottoBill = model<ILottoBill, TLottoBillDocModel>('lotto_bills', lottoBillSchema)

export default LottoBill

export async function serializeLottoBill(bill: ILottoBillDoc) {
  const user = await User.findById(bill.userId)

  return {
    id: bill._id,
    lottoId: bill.lottoId,
    lottoPeriodId: bill.lottoPeriodId,
    userId: bill.userId,
    lottoname: bill.lottoname,
    betTotal: bill.betTotal,
    betResult: bill.betResult,
    betDiscount: bill.betDiscount,
    betRefund: bill.betRefund,
    status: bill.status,
    createdAt: bill.createdAt,
    note: bill.note,
    user: user ? await serializeUser(user) : null
  }
}

export function serializeLottoBills(bills: ILottoBillDoc[]) {
  return Promise.all(bills.map(serializeLottoBill))
}
