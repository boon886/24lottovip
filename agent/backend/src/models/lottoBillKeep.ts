import { HydratedDocument, ObjectId, Schema, Model, model } from 'mongoose';

export interface ILottoBillKeep {
  lottoBillDetailId: ObjectId
  lottoBillId: ObjectId
  lottoPeriodId: ObjectId
  lottoId: ObjectId
  userId: ObjectId
  betnumber: string
  bet_keep: number
  bet_discount: number
  bet_refund: number
  bet_receive: number
  order: number
}

export type ILottoBillKeepDoc = HydratedDocument<ILottoBillKeep>

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type TLottoBillKeepModel = Model<ILottoBillKeep, {}, {}, {}, ILottoBillKeepDoc>

const lottoBillKeepSchema = new Schema<ILottoBillKeep, TLottoBillKeepModel>({
  lottoBillDetailId: { type: Schema.Types.ObjectId, required: true, index: true },
  lottoBillId: { type: Schema.Types.ObjectId, required: true, index: true },
  lottoPeriodId: { type: Schema.Types.ObjectId, required: true, index: true },
  lottoId: { type: Schema.Types.ObjectId, required: true, index: true },
  userId: { type: Schema.Types.ObjectId, required: true, index: true },
  betnumber: { type: String, default: '' },
  bet_keep: { type: Number, default: 0 },
  bet_discount: { type: Number, default: 0 },
  bet_refund: { type: Number, default: 0 },
  bet_receive: { type: Number, default: 0 },
  order: { type: Number, default: 0 },
})

export const LottoBillKeep = model<ILottoBillKeep, TLottoBillKeepModel>('lotto_billkeeps', lottoBillKeepSchema)

export default LottoBillKeep

export function serializeLottoBillKeep(bill: ILottoBillKeepDoc) {
  return {
    id: bill._id,
    lottoBillDetailId: bill.lottoBillDetailId,
    lottoBillId: bill.lottoBillId,
    lottoPeriodId: bill.lottoPeriodId,
    lottoId: bill.lottoId,
    userId: bill.userId,
    betnumber: bill.betnumber,
    bet_keep: bill.bet_keep,
    bet_discount: bill.bet_discount,
    bet_refund: bill.bet_refund,
    bet_receive: bill.bet_receive,
    order: bill.order,
  }
}
