import { HydratedDocument, ObjectId, Schema, Model, model } from 'mongoose';
import type { IRateName } from './payRate';
import { RateName } from './payRate';

export interface ILimitLotto {
  userId: ObjectId
  lottoId: ObjectId
  rates: Partial<Record<IRateName, number>>
}

export type ILimitLottoDoc = HydratedDocument<ILimitLotto>

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type TLottoBillDocModel = Model<ILimitLotto, {}, {}, {}, ILimitLottoDoc>

const limitLottoSchema = new Schema<ILimitLotto, TLottoBillDocModel>({
  userId: { type: Schema.Types.ObjectId, required: true, index: true },
  lottoId: { type: Schema.Types.ObjectId, required: true, index: true },
  rates: RateName.reduce((all, name) => Object.assign(all, { [name]: { type: Number, default: 0 } }), {}),
})

export const LimitLotto = model<ILimitLotto, TLottoBillDocModel>('limit_lottos', limitLottoSchema)

export default LimitLotto

export async function serializeLimitLotto(limit: ILimitLottoDoc) {
  return {
    id: limit._id,
    lottoId: limit.lottoId,
    rates: limit.rates,
  }
}

export function serializeLimitLottos(limits: ILimitLottoDoc[]) {
  return Promise.all(limits.map(serializeLimitLotto))
}
