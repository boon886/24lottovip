import { HydratedDocument, ObjectId, Model, Schema, model } from 'mongoose';

export enum LottoPeriodStatus {
  DRAFT = 'draft',
  OPEN = 'open',
  CLOSED = 'closed'
}

export interface ILottoPeriod {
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
})

export const LottoPeriod = model<ILottoPeriod, LottoPeriodModelType, ILottoPeriodQueryHelpers>('lotto_period', lottoPeriodSchema)

export default LottoPeriod
