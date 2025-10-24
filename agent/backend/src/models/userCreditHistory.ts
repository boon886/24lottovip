import { HydratedDocument, ObjectId, Schema, Model, model } from 'mongoose';

export enum UserCreditHistoryNote {
  TOTAL_CREDIT_CHANGE = 'total_credit_change',
  DEPOSIT = 'deposit',
  WITHDRAW = 'withdraw',
  ADJUSTMENT = 'adjustment'
}

export enum UserCreditTransactionType {
  DEPOSIT = 'deposit',
  WITHDRAW = 'withdraw',
  BETTING = 'betting',
  WIN = 'win',
  ADJUSTMENT = 'adjustment',
  ADMIN_DEPOSIT = 'admin_deposit',
  ADMIN_WITHDRAW = 'admin_withdraw',
}

export enum WithdrawStatus {
  PENDING = 'pending',
  PROCESSING = 'processing',
  SUCCESS = 'success',
  CANCELLED = 'cancelled',
  FAILED = 'failed',
}

export enum WithdrawMethod {
  BANK = 'bank',
  TRUEWALLET = 'truewallet',
  CRYPTO = 'crypto',
  PEER2PAY = 'peer2pay',
  CREDIT = 'credit',
}

export interface IWithdrawalDetails {
  method?: WithdrawMethod
  amount?: number
  bankName?: string
  accountNumber?: string
  accountName?: string
  bankAccountId?: ObjectId
  phoneNumber?: string
  walletAddress?: string
  network?: string
  currency?: string
  reference?: string
  fee?: number
  netAmount?: number
  status?: WithdrawStatus
}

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
  transaction_type?: UserCreditTransactionType
  withdrawal?: IWithdrawalDetails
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
  transaction_type: {
    type: String,
    enum: Object.values(UserCreditTransactionType),
    default: UserCreditTransactionType.ADJUSTMENT,
    index: true,
  },
  withdrawal: {
    method: { type: String, enum: Object.values(WithdrawMethod) },
    amount: { type: Number, default: 0 },
    bankName: { type: String, default: '' },
    accountNumber: { type: String, default: '' },
    accountName: { type: String, default: '' },
    bankAccountId: { type: Schema.Types.ObjectId },
    phoneNumber: { type: String, default: '' },
    walletAddress: { type: String, default: '' },
    network: { type: String, default: '' },
    currency: { type: String, default: '' },
    reference: { type: String, default: '' },
    fee: { type: Number, default: 0 },
    netAmount: { type: Number, default: 0 },
    status: {
      type: String,
      enum: Object.values(WithdrawStatus),
      default: WithdrawStatus.PENDING,
      index: true,
    },
  },
}, { timestamps: true })

userCreditHistorySchema.index({ actor: 1, timestamp: -1 })
userCreditHistorySchema.index({ target: 1, timestamp: -1 })
userCreditHistorySchema.index({ transaction_type: 1, timestamp: -1 })
userCreditHistorySchema.index({ 'withdrawal.status': 1, timestamp: -1 })
userCreditHistorySchema.index({ 'withdrawal.reference': 1 }, { sparse: true })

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
    transaction_type: history.transaction_type,
    withdrawal: history.withdrawal,
  }
}
