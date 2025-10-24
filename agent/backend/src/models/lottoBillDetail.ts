import { HydratedDocument, ObjectId, Schema, Model, model } from 'mongoose';
import { IRateName } from './payRate';

export interface ILottoBillDetail {
  lottoBillId: ObjectId
  lottoId: ObjectId
  lottoPeriodId: ObjectId
  typeofbet: IRateName
  betnumber: string
  price: number
  payRate: number
  discount: number
  result: number
  refund: number
  remark: string
  timestamp: Date
}

export type ILottoBillDetailDoc = HydratedDocument<ILottoBillDetail>

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type TLottoBillDetailModel = Model<ILottoBillDetail, {}, {}, {}, ILottoBillDetailDoc>

const lottoBillDetailSchema = new Schema<ILottoBillDetail, TLottoBillDetailModel>({
  lottoBillId: { type: Schema.Types.ObjectId, required: true, index: true },
  lottoId: { type: Schema.Types.ObjectId, required: true, index: true },
  lottoPeriodId: { type: Schema.Types.ObjectId, required: true, index: true },
  typeofbet: { type: String },
  betnumber: { type: String, default: '' },
  price: { type: Number, default: 0 },
  payRate: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  result: { type: Number, default: 0 },
  refund: { type: Number, default: 0 },
  remark: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now },
})

export const LottoBillDetail = model<ILottoBillDetail, TLottoBillDetailModel>('lotto_billdetails', lottoBillDetailSchema)

export default LottoBillDetail

export function serializeLottoBillDetail(bill: ILottoBillDetailDoc) {
  return {
    id: bill._id,
    lottoBillId: bill.lottoBillId,
    lottoId: bill.lottoId,
    lottoPeriodId: bill.lottoPeriodId,
    typeofbet: bill.typeofbet,
    betnumber: bill.betnumber,
    price: bill.price,
    payRate: bill.payRate,
    discount: bill.discount,
    result: bill.result,
    refund: bill.refund,
    remark: bill.remark,
    timestamp: bill.timestamp,
  }
}
