import { HydratedDocument, ObjectId, Schema, Model, model } from 'mongoose';

export interface IUserCreditHistory {
  actor: ObjectId
  actorUsername: string
  target: ObjectId
  targetUsername: string
  old_credit: number
  new_credit: number
  change_credit: number
  note: string
  timestamp: Date
}

export type IUserCreditHistoryDoc = HydratedDocument<IUserCreditHistory>

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type TUserCreditHistoryModel = Model<IUserCreditHistory, {}, {}, {}, IUserCreditHistoryDoc>

const userCreditHistorySchema = new Schema<IUserCreditHistory, TUserCreditHistoryModel>({
  actor: { type: Schema.Types.ObjectId, required: true, index: true },
  actorUsername: { type: String, default: '' },
  target: { type: Schema.Types.ObjectId, required: true, index: true },
  targetUsername: { type: String, default: '' },
  old_credit: { type: Number, default: 0 },
  new_credit: { type: Number, default: 0 },
  change_credit: { type: Number, default: 0 },
  note: { type: String, default: '' },
  timestamp: { type: Date, default: Date.now },
})

export const UserCreditHistory = model<IUserCreditHistory, TUserCreditHistoryModel>('user_credit_histories', userCreditHistorySchema)

export default UserCreditHistory

export function serializeUserCreditHistory(history: IUserCreditHistoryDoc) {
  return {
    id: history._id,
    actor: history.actor,
    actorUsername: history.actorUsername,
    target: history.target,
    targetUsername: history.targetUsername,
    old_credit: history.old_credit,
    new_credit: history.new_credit,
    change_credit: history.change_credit,
    note: history.note,
    timestamp: history.timestamp,
  }
}
