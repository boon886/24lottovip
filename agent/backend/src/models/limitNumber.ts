import { HydratedDocument, ObjectId, Schema, Model, model } from 'mongoose';
import type { IRateName } from './payRate';
import { RateName } from './payRate';

export interface ILimitNumberDetail {
  number: string
  limit: number
}

export interface ILimitNumber {
  userId: ObjectId
  lottoId: ObjectId
  lottoPeriodId: ObjectId
  rates: Partial<Record<IRateName, ILimitNumberDetail[]>>
}

export type ILimitNumberDoc = HydratedDocument<ILimitNumber>

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type TLottoBillDocModel = Model<ILimitNumber, {}, {}, {}, ILimitNumberDoc>

const limitNumberSchema = new Schema<ILimitNumber, TLottoBillDocModel>({
  userId: { type: Schema.Types.ObjectId, required: true, index: true },
  lottoId: { type: Schema.Types.ObjectId, required: true, index: true },
  lottoPeriodId: { type: Schema.Types.ObjectId, required: true, index: true },
  rates: RateName.reduce((all, name) => Object.assign(all, {
    [name]: [
      {
        number: { type: String, required: true },
        limit: { type: Number, required: true },
      }
    ]
  }), {}),
})

export const LimitNumber = model<ILimitNumber, TLottoBillDocModel>('limit_numbers', limitNumberSchema)

export default LimitNumber

export async function serializeLimitNumber(limit: ILimitNumberDoc) {
  return {
    id: limit._id,
    lottoId: limit.lottoId,
    lottoPeriodId: limit.lottoPeriodId,
    rates: Object.keys(limit.rates).reduce((all, name) => {
      return Object.assign(all, { [name]: limit.rates[name].map(detail => ({ id: detail._id, number: detail.number, limit: detail.limit })) })
    }, {})
  }
}

export function serializeLimitNumbers(limits: ILimitNumberDoc[]) {
  return Promise.all(limits.map(serializeLimitNumber))
}
