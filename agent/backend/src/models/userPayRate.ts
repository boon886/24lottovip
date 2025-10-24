import { HydratedDocument, Types, Schema } from 'mongoose'
import { IRateName, RateName } from './payRate'
import type { NameObject } from '../utils/name'

export interface IUserPayRateLotto {
  lottoId: Types.ObjectId
  enabled: boolean
  rate: Partial<Record<IRateName, number>>
  commission: Partial<Record<IRateName, number>>
}

export interface IUserPayRate {
  rateId: Types.ObjectId
  name: NameObject
  default: boolean
  enabled: boolean
  lottos: (IUserPayRateLotto & { _id?: Types.ObjectId })[]
}

export type IUserPayRateDoc = HydratedDocument<IUserPayRate>

export const userPayRateLottoSchema = new Schema<IUserPayRateLotto>({
  lottoId: { type: Schema.Types.ObjectId, required: true, index: true },
  enabled: { type: Boolean, default: true },
  rate: RateName.reduce((all, name) => Object.assign(all, { [name]: { type: Number } }), {}),
  commission: RateName.reduce((all, name) => Object.assign(all, { [name]: { type: Number } }), {}),
})

export const userPayRateSchema = new Schema<IUserPayRate>({
  rateId: { type: Schema.Types.ObjectId, required: false, index: true },
  name: {
    th: { type: String, required: true },
    en: { type: String, required: true },
  },
  default: { type: Boolean, default: false },
  enabled: { type: Boolean, default: false },
  lottos: [userPayRateLottoSchema]
})

export function serializeUserPayRate(rate: IUserPayRateDoc) {
  return {
    id: rate._id,
    rateId: rate.rateId,
    name: rate.name,
    default: rate.default,
    enabled: rate.enabled,
    lottos: rate.lottos.map(lotto => ({
      id: lotto._id,
      lottoId: lotto.lottoId,
      enabled: lotto.enabled,
      rate: lotto.rate,
      commission: lotto.commission,
    })),
  }
}

export function serializeUserPayRates(rates: IUserPayRateDoc[]) {
  return rates.map(serializeUserPayRate)
}
