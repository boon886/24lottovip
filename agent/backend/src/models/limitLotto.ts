import { HydratedDocument, ObjectId, Schema, Model, model } from 'mongoose';
import type { IRateName } from './payRate';
import { RateName } from './payRate';

export interface ILimitLottoItem {
  rates: Partial<Record<IRateName, number>>
}

export interface ILimitLotto {
  userId: ObjectId
  lottos: Record<string, ILimitLottoItem> // key เป็น lottoId string, value เป็น rates
}

export type ILimitLottoDoc = HydratedDocument<ILimitLotto>

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type TLottoBillDocModel = Model<ILimitLotto, {}, {}, {}, ILimitLottoDoc>

const limitLottoItemSchema = new Schema<ILimitLottoItem>({
  rates: RateName.reduce((all, name) => Object.assign(all, { [name]: { type: Number, default: 0 } }), {}),
}, { _id: false })

const limitLottoSchema = new Schema<ILimitLotto, TLottoBillDocModel>({
  userId: { type: Schema.Types.ObjectId, required: true, unique: true, index: true },
  lottos: {
    type: Schema.Types.Mixed,
    default: {},
  },
})

// Indexes
// userId index (มีอยู่แล้วจาก inline index ใน schema definition)
// สำหรับ Mixed type (lottos) MongoDB จะไม่สามารถสร้าง index แบบปกติได้
// แต่เราสามารถใช้ $exists query หรือ aggregation pipeline เพื่อค้นหาได้
// การเข้าถึง lottoId ใน object เป็น O(1) อยู่แล้ว เพราะเป็น object property access

export const LimitLotto = model<ILimitLotto, TLottoBillDocModel>('limit_lottos', limitLottoSchema)

export default LimitLotto

export async function serializeLimitLotto(limit: ILimitLottoDoc) {
  const result: Array<{ lottoId: string; rates: Partial<Record<IRateName, number>> }> = []
  
  if (limit.lottos && typeof limit.lottos === 'object') {
    // lottos เป็น plain object ที่มี key เป็น lottoId string
    for (const [lottoId, item] of Object.entries(limit.lottos)) {
      const limitItem = item as ILimitLottoItem
      result.push({
        lottoId,
        rates: limitItem?.rates || {},
      })
    }
  }
  
  return result
}

export async function serializeLimitLottos(limit: ILimitLottoDoc | null) {
  if (!limit) return []
  return await serializeLimitLotto(limit)
}

/**
 * ค้นหา users ที่มี limit สำหรับ lottoId นี้
 * ใช้ $exists query เพื่อค้นหา keys ใน lottos object
 * @param lottoId - ObjectId หรือ string ของ lottoId
 * @returns Array of ILimitLottoDoc
 */
export async function findUsersByLottoId(lottoId: string | ObjectId): Promise<ILimitLottoDoc[]> {
  const lottoIdStr = typeof lottoId === 'string' ? lottoId : lottoId.toString()
  return await LimitLotto.find({
    [`lottos.${lottoIdStr}`]: { $exists: true }
  }).exec()
}

/**
 * ค้นหา limit ของ lottoId สำหรับ user นี้
 * @param userId - ObjectId ของ user
 * @param lottoId - ObjectId หรือ string ของ lottoId
 * @returns ILimitLottoItem | null
 */
export async function findLottoLimitByUser(userId: ObjectId, lottoId: string | ObjectId): Promise<ILimitLottoItem | null> {
  const lottoIdStr = typeof lottoId === 'string' ? lottoId : lottoId.toString()
  const limit = await LimitLotto.findOne({ userId }).exec()
  
  if (!limit || !limit.lottos || typeof limit.lottos !== 'object') {
    return null
  }
  
  const lottosObj = limit.lottos as Record<string, ILimitLottoItem>
  return lottosObj[lottoIdStr] || null
}
