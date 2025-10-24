import { HydratedDocument, Types, Schema, model } from 'mongoose'
import type { NameObject } from '../utils/name';

export type IRateName = '4บน' | '4ล่าง' | '4โต้ด' | '3บน' | '3ล่าง' | '3โต้ด' | '2บน' | '2ล่าง' | '2โต้ด' | 'วิ่งบน' | 'วิ่งล่าง'
export const RateName: IRateName[] = ['4บน', '4ล่าง', '4โต้ด', '3บน', '3ล่าง', '3โต้ด', '2บน', '2ล่าง', '2โต้ด', 'วิ่งบน', 'วิ่งล่าง']

export function RateNameObject<T>(defaultValue: T): Record<IRateName, T> {
  return RateName.reduce((p, c) => (p[c] = defaultValue, p), {} as Record<IRateName, T>)
}

export interface IPayRate {
  name: NameObject
  default: boolean
  enabled: boolean
  lottos: IPayRateLotto[]
}

interface IPayRateLotto {
  lottoId: Types.ObjectId
  enabled: boolean
  rate: Partial<Record<IRateName, number>>
  commission: Partial<Record<IRateName, number>>
}

export type IPayRateDoc = HydratedDocument<IPayRate>

export const payRateLottoSchema = new Schema<IPayRateLotto>({
  lottoId: { type: Schema.Types.ObjectId, required: true, index: true },
  enabled: { type: Boolean, default: true },
  rate: RateName.reduce((all, name) => Object.assign(all, { [name]: { type: Number, default: 0, } }), {}),
  commission: RateName.reduce((all, name) => Object.assign(all, { [name]: { type: Number, default: 0, } }), {}),
})

export const payRateSchema = new Schema<IPayRate>({
  name: {
    th: { type: String, required: true },
    en: { type: String, required: true },
  },
  default: { type: Boolean, default: false },
  enabled: { type: Boolean, default: true },
  lottos: [payRateLottoSchema]
})

export const PayRate = model<IPayRate>('pay_rates', payRateSchema)

export default PayRate

export function serializePayRate(rate: IPayRateDoc) {
  return {
    id: rate._id,
    name: rate.name,
    default: rate.default,
    enabled: rate.enabled,
    lottos: rate.lottos,
  }
}

export function serializePayRates(rates: IPayRateDoc[]) {
  return Promise.all(rates.map(serializePayRate))
}
