import { type HydratedDocument, Types, Schema } from 'mongoose'

export interface IEnableLotto {
  lottoId: Types.ObjectId
  enabled: boolean
}

export type IEnableLottoDoc = HydratedDocument<IEnableLotto>

export const enableLottoSchema = new Schema<IEnableLotto>({
  lottoId: { type: Schema.Types.ObjectId, required: true, index: true },
  enabled: { type: Boolean, default: true },
})

export function serializeEnableLotto(rate: IEnableLottoDoc) {
  return {
    id: rate._id,
    lottoId: rate.lottoId,
    enabled: rate.enabled,
  }
}

export function serializeEnableLottos(rates: IEnableLottoDoc[]) {
  return rates.map(serializeEnableLotto)
}
