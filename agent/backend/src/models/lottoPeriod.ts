import { HydratedDocument, ObjectId, Model, Schema, model } from 'mongoose';

export enum LottoPeriodStatus {
  DRAFT = 'draft',
  OPEN = 'open',
  CLOSED = 'closed',
  CANCELED = 'canceled',
}

type LottoPeriodResult = Record<string, string>

export type ILottoPeriod = {
  lottoId: ObjectId
  name: {
    th: string
    en: string
  }
  round: number
  status: LottoPeriodStatus,
  openAt: Date
  closeAt: Date
  createdAt: Date
  result?: LottoPeriodResult
}

export type ILottoPeriodDoc = HydratedDocument<ILottoPeriod>

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface ILottoPeriodMethods { }

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface ILottoPeriodQueryHelpers { }


type THydratedLottoPeriodDocument = HydratedDocument<ILottoPeriod> & ILottoPeriodMethods & {}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type LottoPeriodModelType = Model<ILottoPeriod, ILottoPeriodQueryHelpers, ILottoPeriodMethods, {}, THydratedLottoPeriodDocument>

const lottoPeriodSchema = new Schema<ILottoPeriod, LottoPeriodModelType, ILottoPeriodMethods, ILottoPeriodQueryHelpers>({
  lottoId: { type: Schema.Types.ObjectId, required: true },
  name: {
    th: { type: String, required: true },
    en: { type: String, required: true },
  },
  round: { type: Number, required: true },
  status: { type: String, default: LottoPeriodStatus.DRAFT },
  openAt: { type: Date, default: null },
  closeAt: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
  result: { type: Schema.Types.Mixed }
})

export const LottoPeriod = model<ILottoPeriod, LottoPeriodModelType, ILottoPeriodQueryHelpers>('lotto_period', lottoPeriodSchema)

export default LottoPeriod

export function serializeLottoPeriod(period: ILottoPeriodDoc) {
  return {
    id: period._id,
    lottoId: period.lottoId,
    name: period.name,
    round: period.round,
    status: period.status,
    openAt: period.openAt,
    closeAt: period.closeAt,
    result: period.result,
  }
}

export function serializeLottoPeriods(periods: ILottoPeriodDoc[]) {
  return Promise.all(periods.map(serializeLottoPeriod))
}
