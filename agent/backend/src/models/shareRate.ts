import { type HydratedDocument, Types, Schema } from 'mongoose'

export interface IShareRate {
  lottoId: Types.ObjectId
  enabled: boolean
  /** rate ที่ได้มาจาก parent */
  receive_rate: number
  /** rate ที่เก็บ */
  keep_rate: number
  /** parent keep rate (คำนวณว่า parent จะเก็บเท่าไหร่) */
  parent_keep_rate: number
  /** ข้างล่างใช้ */
  downline_rate: number
}

export type IShareRateDoc = HydratedDocument<IShareRate>

export const shareRateSchema = new Schema<IShareRate>({
  lottoId: { type: Schema.Types.ObjectId, required: true, index: true },
  enabled: { type: Boolean, default: true },
  receive_rate: { type: Number, default: 100 },
  keep_rate: { type: Number, default: 0 },
  parent_keep_rate: { type: Number, default: 0 },
  downline_rate: { type: Number, default: 0 },
})

export function serializeShareRate(rate: IShareRateDoc) {
  return {
    id: rate._id,
    lottoId: rate.lottoId,
    enabled: rate.enabled,
    receive_rate: rate.receive_rate,
    keep_rate: rate.keep_rate,
    downline_rate: rate.downline_rate,
  }
}

export function serializeShareRates(rates: IShareRateDoc[]) {
  return rates.map(serializeShareRate)
}
