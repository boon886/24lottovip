import { type HydratedDocument, Types, Schema, type Model, model } from 'mongoose'
import type * as SocketIO from 'socket.io'
import type { DecorateAcknowledgementsWithMultipleResponses } from 'socket.io/dist/typed-events'
import { io } from '../server'

export enum UserStatus {
  NORMAL = 'normal',
  SUSPEND_BET = 'suspend_bet',
  SUSPEND_LOGIN = 'suspend_login',
}

export enum UserType {
  ADMIN = 'admin',
  ASSIT = 'assitant',
  AGENT = 'agent',
  MEMBER = 'member',
}

export interface IUser {
  parent?: Types.ObjectId
  username: string
  password: string
  name: string
  phoneNumber: string
  status: UserStatus
  usedCredit: number
  remainCredit: number
  totalCredit: number
  type: UserType,
  role?: Types.ObjectId
  bankAccount: {
    bankName: string
    accountName: string
    accountNumber: string
  },
  createdAt: Date
  createdBy: Types.ObjectId
  updatedAt: Date
  updatedBy: Types.ObjectId | null
  lastLogin: Date
}

export type IUserDoc = THydratedUserDocument

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface IUserMethods {
  getSocketChannel: () => SocketIO.BroadcastOperator<DecorateAcknowledgementsWithMultipleResponses<SocketIO.DefaultEventsMap>, any>
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface UserQueryHelpers { }

type THydratedUserDocument = HydratedDocument<IUser> & IUserMethods & {
  // payRates?: Types.DocumentArray<IUserPayRateDoc>
  // shareRates?: Types.DocumentArray<IShareRateDoc>
  // minMaxRates?: Types.DocumentArray<IMinMaxRateDoc>
  // enableLottos?: Types.DocumentArray<IEnableLottoDoc>
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type UserModelType = Model<IUser, UserQueryHelpers, IUserMethods, {}, THydratedUserDocument>

const userSchema = new Schema<IUser, UserModelType, IUserMethods, UserQueryHelpers>({
  parent: { type: Schema.Types.ObjectId, allowNull: true, index: true },
  username: { type: String, required: true, index: true },
  password: { type: String, required: true },
  name: { type: String, allowNull: true },
  phoneNumber: { type: String, allowNull: true },
  status: { type: String, default: UserStatus.NORMAL },
  usedCredit: { type: Number, default: 0 },
  remainCredit: { type: Number, default: 0 },
  totalCredit: { type: Number, default: 0 },
  role: { type: Schema.Types.ObjectId, allowNull: true },
  type: { type: String, default: UserType.MEMBER, index: true },
  bankAccount: {
    bankName: { type: String, allowNull: true },
    accountName: { type: String, allowNull: true },
    accountNumber: { type: String, allowNull: true },
  },
  createdAt: { type: Date, default: Date.now },
  createdBy: { type: Schema.Types.ObjectId, default: null },
  updatedAt: { type: Date, default: null },
  updatedBy: { type: Schema.Types.ObjectId, default: null },
  lastLogin: { type: Date, default: null },
}, {
  methods: {
    getSocketChannel() {
      return io.to('user/notify/' + this._id.toString())
    }
  }
})

export const User = model<IUser, UserModelType, UserQueryHelpers>('user', userSchema)

export default User

export async function serializeUser(user: IUserDoc, noRate = false) {
  const data = {
    id: user._id,
    username: user.username,
    name: user.name,
    phoneNumber: user.phoneNumber,
    status: user.status,
    usedCredit: user.usedCredit,
    remainCredit: user.remainCredit,
    totalCredit: user.totalCredit,
    type: user.type,
    bankAccount: user.bankAccount,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    lastLogin: user.lastLogin,
  }

  return data
}

export function serializeUsers(users: IUserDoc[], noRate = false) {
  return Promise.all(users.map(user => serializeUser(user, noRate)))
}

export function isUserType(type: string): type is UserType {
  return type in UserType
}

export function isUserStatus(status: string): status is UserStatus {
  return status in UserStatus
}
