// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { HydratedDocument, Types, Schema, model } from 'mongoose'
import { IRateName, RateName } from './payRate'

export interface IMinMaxRate {
  parentRate?: Types.ObjectId
  lottoId: Types.ObjectId
  enabled: boolean
  min: Record<IRateName, number>
  max: Record<IRateName, number>
}

export type IMinMaxRateDoc = HydratedDocument<IMinMaxRate>

export const minMaxRateSchema = new Schema<IMinMaxRate>({
  parentRate: { type: Schema.Types.ObjectId, required: false, index: true },
  lottoId: { type: Schema.Types.ObjectId, required: true, index: true },
  enabled: { type: Boolean, default: true },
  min: RateName.reduce((all, name) => Object.assign(all, { [name]: { type: Number, default: 1, } }), {}),
  max: RateName.reduce((all, name) => Object.assign(all, { [name]: { type: Number, default: 10000, } }), {}),
})

export function serializeMinMaxRate(rate: IMinMaxRateDoc) {
  return {
    id: rate._id,
    parentRate: rate.parentRate,
    lottoId: rate.lottoId,
    enabled: rate.enabled,
    min: rate.min,
    max: rate.max,
  }
}

export function serializeMinMaxRates(rates: IMinMaxRateDoc[]) {
  return rates.map(serializeMinMaxRate)
}
