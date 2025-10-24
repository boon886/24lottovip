import { HydratedDocument, ObjectId, Schema, model } from 'mongoose';
import type { NameObject } from '../utils/name';

export interface ILottoCategory {
  code: string
  name: NameObject
  items: ILotto[]
  sortOrder: number
  enabled: boolean
  createdAt: Date
  createdBy: ObjectId
  updatedAt: Date
  updatedBy: ObjectId
}

export interface ILotto {
  code: string
  name: NameObject
  openTime: string
  openInterval: string
  closeTime: string
  closeInterval: string
  /** @deprecated */
  timeclose: string
  /** @deprecated */
  interval: string
  // period: {
  //   id: string
  //   name: string
  //   code: string
  //   enabled: false
  //   start_date: Date
  //   start_date_epoch: number
  //   end_date: Date
  //   end_date_epoch: number
  //   reward_date: Date
  //   reward_date_epoch: number
  //   is_open: boolean
  //   is_active: boolean
  //   award: {
  //     id: string
  //     name: string
  //     product_name: string
  //     code: string
  //     period_code: string
  //     product_code: string
  //     award_status: number
  //     game_items: null
  //     set_items: null
  //     result_text: string
  //     reward_date: Date
  //     payment_status: string
  //     profit_status: string
  //     stat: {
  //       total_bills: number
  //       total_wins: number
  //       total_bets: number
  //       total_payout: number
  //       profit_process_ms: number
  //       payment_process_ms: number
  //       total_reward_process_ms: number
  //       period_cleared_process_ms: number
  //     },
  //     is_period_clear: boolean
  //     period_cleared_at: Date
  //   },
  //   period_status: number
  //   result_text: string
  //   is_suspend: boolean
  // },
  // is_risk_number: boolean
  sortOrder: number
  enabled: boolean
  createdAt: Date
  createdBy: ObjectId
  updatedAt: Date
  updatedBy: ObjectId
}

export type ILottoCategoryDoc = HydratedDocument<ILottoCategory>
export type ILottoDoc = HydratedDocument<ILotto>

const lottoSchema = new Schema<ILotto>({
  code: { type: String, index: true },
  name: {
    th: { type: String, required: true },
    en: { type: String, required: true },
  },
  openTime: { type: String, default: '' },
  openInterval: { type: String, default: '' },
  closeTime: { type: String, default: '' },
  closeInterval: { type: String, default: '' },
  /** @deprecated */
  timeclose: { type: String, required: false },
  /** @deprecated */
  interval: { type: String, required: false },
  sortOrder: { type: Number, default: 0 },
  enabled: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  createdBy: { type: Schema.Types.ObjectId, default: null },
  updatedAt: { type: Date, default: null },
  updatedBy: { type: Schema.Types.ObjectId, default: null },
})

export const Lotto = model<ILotto>('lotto', lottoSchema)

const lottoCategorySchema = new Schema<ILottoCategory>({
  code: { type: String, index: true },
  name: {
    th: { type: String, required: true },
    en: { type: String, required: true },
  },
  items: [{ type: Schema.Types.ObjectId, ref: 'lotto' }],
  sortOrder: { type: Number, default: 0 },
  enabled: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  createdBy: { type: Schema.Types.ObjectId, default: null },
  updatedAt: { type: Date, default: null },
  updatedBy: { type: Schema.Types.ObjectId, default: null },
})

export const LottoCategory = model<ILottoCategory>('lotto_category', lottoCategorySchema)

export default LottoCategory

export function serializeLottoCategory(category: ILottoCategoryDoc) {
  return {
    id: category._id,
    code: category.code,
    name: category.name,
    items: category.items.map((item) => item instanceof Lotto ? serializeLotto(item) : item.toString()),
    sortOrder: category.sortOrder,
    enabled: category.enabled,
    createdAt: category.createdAt,
    createdBy: category.createdBy,
    updatedAt: category.updatedAt,
    updatedBy: category.updatedBy,
  }
}

export function serializeLottoCategories(categories: ILottoCategoryDoc[]) {
  return Promise.all(categories.map(serializeLottoCategory))
}

export function serializeLotto(lotto: ILottoDoc) {
  return {
    id: lotto._id,
    code: lotto.code,
    name: lotto.name,
    openTime: lotto.openTime,
    openInterval: lotto.openInterval,
    closeTime: lotto.closeTime,
    closeInterval: lotto.closeInterval,
    timeclose: lotto.timeclose,
    interval: lotto.interval,
    sortOrder: lotto.sortOrder,
    enabled: lotto.enabled,
    createdAt: lotto.createdAt,
    createdBy: lotto.createdBy,
    updatedAt: lotto.updatedAt,
    updatedBy: lotto.updatedBy,
  }
}

export function serializeLottos(lottos: ILottoDoc[]) {
  return Promise.all(lottos.map(serializeLotto))
}
