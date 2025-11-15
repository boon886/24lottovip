import { type HydratedDocument, Types, Schema, type Model, model } from 'mongoose'
import { type IShareRateDoc, type IShareRate, shareRateSchema, serializeShareRates } from './shareRate'
import { type IMinMaxRate, type IMinMaxRateDoc, minMaxRateSchema, serializeMinMaxRates } from './minMax'
import { type IUserPayRate, type IUserPayRateDoc, serializeUserPayRates, userPayRateSchema } from './userPayRate'
import { type IEnableLotto, type IEnableLottoDoc, serializeEnableLottos, enableLottoSchema } from './enableLotto'
import Role, { IRoleDoc, RoleType, serializeRole } from './role'
import PayRate from './payRate'
import { Lotto } from './lotto'
import { Bank } from './bank'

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

export enum TransactionConfigRule {
  FREEDOM = 1,
  DAYS_OF_WEEK = 2,
  EVERYDAY = 3
}

export interface ITransactionConfig {
  rule: TransactionConfigRule
  amountPerDay: number
  mon: boolean
  tue: boolean
  wed: boolean
  thu: boolean
  fri: boolean
  sat: boolean
  sun: boolean
}

interface AssistantPermissionDetail {
  view: boolean
  edit: boolean
}

export interface IAssistantPermission {
  bet: AssistantPermissionDetail
  user: AssistantPermissionDetail
  winlose: AssistantPermissionDetail
  finance: AssistantPermissionDetail
}

export interface ILineOaConfig {
  channelAccessToken: string
  channelSecret: string
  channelId: string
  liffId?: string
  webhookUrl?: string
}

export interface IBankAccount {
  bankCode: string
  accountNumber: string
  accountNameTh: string
  accountNameEn: string
  default: boolean
  createdAt: Date
  updatedAt: Date
  updatedBy: Types.ObjectId | null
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
  txConfig?: ITransactionConfig
  payRates: (IUserPayRate & { _id?: Types.ObjectId })[]
  shareRates: (IShareRate & { _id?: Types.ObjectId })[]
  minMaxRates: (IMinMaxRate & { _id?: Types.ObjectId })[]
  enableLottos: (IEnableLotto & { _id?: Types.ObjectId })[]
  lineOaConfigs: (ILineOaConfig & { _id?: Types.ObjectId })[]
  bankAccounts: (IBankAccount & { _id?: Types.ObjectId })[]
  assistantPermission?: IAssistantPermission
  createdAt: Date
  createdBy: Types.ObjectId
  updatedAt: Date
  updatedBy: Types.ObjectId | null
  lastLogin: Date
}

export type IUserDoc = THydratedUserDocument
export interface IAssistant extends IUser {
  assistantPermission: IAssistantPermission
}
export type IAssistantDoc = IUserDoc & HydratedDocument<IAssistant>

interface IUserMethods {
  getRole(): Promise<IRoleDoc | null>
  getAgents(): Promise<IUserDoc[]>
  getMembers(): Promise<IUserDoc[]>
  getChildren(): Promise<IUserDoc[]>
  copyParentPayRates(): Promise<void>
  updatePayRateEnable(enable: boolean, rateIds?: string | Types.ObjectId | string[] | Types.ObjectId[], lottoIds?: string | Types.ObjectId | string[] | Types.ObjectId[], includeChildren?: boolean): Promise<void>
  updateEnableLotto(enable: boolean, lottoIds?: string | Types.ObjectId | string[] | Types.ObjectId[], includeChildren?: boolean): Promise<void>
  updateChildrenPayRates(rateId?: string | Types.ObjectId): Promise<void>
  updateShareRate(lottoId: string | Types.ObjectId, keepValue: number): Promise<void>
  updateShareRates(): Promise<void>
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface UserQueryHelpers { }

export type ILineOaConfigDoc = HydratedDocument<ILineOaConfig>
export type IBankAccountDoc = HydratedDocument<IBankAccount>

type THydratedUserDocument = HydratedDocument<IUser> & IUserMethods & {
  payRates?: Types.DocumentArray<IUserPayRateDoc>
  shareRates?: Types.DocumentArray<IShareRateDoc>
  minMaxRates?: Types.DocumentArray<IMinMaxRateDoc>
  enableLottos?: Types.DocumentArray<IEnableLottoDoc>
  lineOaConfigs?: Types.DocumentArray<ILineOaConfigDoc>
  bankAccounts?: Types.DocumentArray<IBankAccountDoc>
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
  txConfig: {
    rule: { type: Number, default: TransactionConfigRule.FREEDOM },
    amountPerDay: { type: Number, default: 1 },
    mon: { type: Boolean, default: true },
    tue: { type: Boolean, default: true },
    wed: { type: Boolean, default: true },
    thu: { type: Boolean, default: true },
    fri: { type: Boolean, default: true },
    sat: { type: Boolean, default: true },
    sun: { type: Boolean, default: true },
  },
  payRates: [userPayRateSchema],
  shareRates: [shareRateSchema],
  minMaxRates: [minMaxRateSchema],
  enableLottos: [enableLottoSchema],
  lineOaConfigs: [{
    channelAccessToken: { type: String, required: true },
    channelSecret: { type: String, required: true },
    channelId: { type: String, required: true },
    liffId: { type: String, default: '' },
    webhookUrl: { type: String, default: '' },
  }],
  bankAccounts: [{
    bankCode: { type: String, required: true },
    accountNumber: { type: String, required: true },
    accountNameTh: { type: String, required: true },
    accountNameEn: { type: String, required: true },
    default: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now },
    updatedBy: { type: Schema.Types.ObjectId, allowNull: true },
  }],
  assistantPermission: {
    bet: {
      view: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
    },
    user: {
      view: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
    },
    winlose: {
      view: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
    },
    finance: {
      view: { type: Boolean, default: false },
      edit: { type: Boolean, default: false },
    },
  },
  createdAt: { type: Date, default: Date.now },
  createdBy: { type: Schema.Types.ObjectId, default: null },
  updatedAt: { type: Date, default: null },
  updatedBy: { type: Schema.Types.ObjectId, default: null },
  lastLogin: { type: Date, default: null },
}, {
  methods: {
    getRole() {
      return Role.findById(this.role).exec()
    },

    getAgents() {
      return User.find({
        parent: this._id,
        type: UserType.AGENT,
      })
    },

    getMembers() {
      return User.find({
        parent: this._id,
        type: UserType.MEMBER,
      })
    },

    getChildren() {
      return User.find({
        parent: this._id,
      })
    },

    async copyParentPayRates() {
      if (!this.parent) return

      const parent = await User.findById(this.parent)
      if (!parent) return

      // Parent user is admin, then get global pay rate
      const parentRole = await parent.getRole()
      if (parentRole?.type === RoleType.ADMIN) {
        const rates = await PayRate.find()
        for (const rate of rates) {
          this.payRates.push({
            rateId: rate._id,
            name: rate.name,
            default: rate.default,
            enabled: rate.enabled,
            lottos: rate.lottos,
          })
        }
      } else {
        this.payRates = parent.payRates
      }

      await this.save()
    },

    async updatePayRateEnable(enable: boolean, rateIds?: string | Types.ObjectId | string[] | Types.ObjectId[], lottoIds?: string | Types.ObjectId | string[] | Types.ObjectId[], includeChildren = true) {
      for (const payRate of this.payRates) {
        if (Array.isArray(rateIds) && !rateIds.map(rate => rate.toString()).includes(payRate.rateId?.toString())) continue
        else if (rateIds && !Array.isArray(rateIds) && rateIds.toString() !== payRate.rateId?.toString()) continue

        for (const lotto of payRate.lottos) {
          if (Array.isArray(lottoIds) && !lottoIds.map(lotto => lotto.toString()).includes(lotto.lottoId?.toString())) continue
          else if (lottoIds && !Array.isArray(lottoIds) && lottoIds.toString() !== lotto.lottoId?.toString()) continue

          lotto.enabled = enable
        }
      }

      const tasks: Promise<void>[] = []
      if (includeChildren) {
        const children = await this.getChildren()
        for (const child of children) {
          const task = child.updatePayRateEnable(enable, rateIds, lottoIds, includeChildren)
          tasks.push(task)
        }
      }

      await this.save()
      if (tasks.length > 0) await Promise.all(tasks)
    },



    async updateEnableLotto(enable: boolean, lottoIds?: string | Types.ObjectId | string[] | Types.ObjectId[], includeChildren = true) {
      if (!lottoIds) {
        for (const setting of this.enableLottos) {
          setting.enabled = enable
        }
      } else if (Array.isArray(lottoIds)) {
        for (const lottoId of lottoIds) {
          const setting = this.enableLottos.find((setting) => setting.lottoId.toString() === lottoId.toString())
          if (!setting) {
            this.enableLottos.push({
              lottoId: typeof lottoId === 'string' ? Types.ObjectId.createFromHexString(lottoId) : lottoId,
              enabled: enable,
            })
          } else {
            setting.enabled = enable
          }
        }
      } else {
        const setting = this.enableLottos.find((setting) => setting.lottoId.toString() === lottoIds.toString())
        if (!setting) {
          this.enableLottos.push({
            lottoId: typeof lottoIds === 'string' ? Types.ObjectId.createFromHexString(lottoIds) : lottoIds,
            enabled: enable,
          })
        } else {
          setting.enabled = enable
        }
      }

      const tasks: Promise<void>[] = []
      if (includeChildren) {
        const children = await this.getChildren()
        for (const child of children) {
          const task = child.updateEnableLotto(enable, lottoIds, includeChildren)
          tasks.push(task)
        }
      }

      await this.save()
      if (tasks.length > 0) await Promise.all(tasks)
    },

    async updateChildrenPayRates(rateId?: string | Types.ObjectId) {
      if (!rateId) {
        await Promise.all(this.payRates.map(rate => this.updateChildrenPayRates(rate._id)))
        return
      }

      const rate = this.payRates.find(rate => rate.rateId.toString() === rateId.toString())
      if (!rate) return

      const children = await this.getChildren()
      for (const child of children) {
        const childRate = child.payRates.find(rate => rate.rateId.toString() === rateId.toString())
        if (!childRate) continue

        childRate.default = rate.default
        childRate.name = rate.name
        childRate.lottos.forEach((lottoRate) => {
          const lotto = rate.lottos.find(lotto => lotto.lottoId.toString() === lottoRate.lottoId.toString())
          lottoRate.enabled = lotto?.enabled ?? false
        })

        await child.save()
        await child.updateChildrenPayRates(rateId)
      }
    },

    async updateShareRate(lottoId: string | Types.ObjectId, receiveRate: number) {
      let rate = this.shareRates.find(rate => rate.lottoId.toString() === lottoId.toString())
      const parent = await User.findById(this.parent)
      const parentRate = parent?.shareRates.find(rate => rate.lottoId.toString() === lottoId.toString())

      if (typeof lottoId === 'string') {
        lottoId = new Types.ObjectId(lottoId)
      }

      if (!rate) {
        rate = {
          lottoId,
          enabled: true,
          receive_rate: receiveRate,
          keep_rate: receiveRate,
          parent_keep_rate: 0,
          downline_rate: 0,
        }
        this.shareRates.push(rate)
      }

      if (this.type === UserType.MEMBER) {
        if (parentRate) {
          rate.receive_rate = parentRate.receive_rate - parentRate.keep_rate
          rate.keep_rate = receiveRate
        } else {
          rate.receive_rate = 100
          rate.keep_rate = receiveRate
        }
      } else {
        const keepRate = receiveRate - rate.downline_rate
        if (keepRate < 0) throw new Error('keep_rate_negative')

        rate.receive_rate = receiveRate
        rate.keep_rate = keepRate
      }

      if (parentRate) {
        const parentKeepRate = parentRate.receive_rate - rate.receive_rate
        parentRate.keep_rate = rate.parent_keep_rate = parentKeepRate
      }

      await this.save()
      if (parent) {
        // updateDownlineShareRate include parent.save()
        await updateDownlineShareRate(parent, lottoId)
      }
    },

    async updateShareRates() {
      const isChild = !!this.parent

      const lottos = await Lotto.find()

      if (isChild) {
        // เป็นบัญชีลูก (agent/member)
        const parent = await User.findById(this.parent)
        const parentShareRates = parent?.shareRates || []

        for (const lotto of lottos) {
          const parentShareRate = parentShareRates.find(rate => rate.lottoId.toString() === lotto._id.toString())
          const index = this.shareRates.findIndex(rate => rate.lottoId.toString() === lotto._id.toString())
          const currentShareRate = this.shareRates[index]

          if (!currentShareRate) { // ถ้ายังไม่มี share rate
            if (parentShareRate) { // parent มี share rate
              this.shareRates.push({
                lottoId: lotto._id,
                enabled: parentShareRate.enabled,
                receive_rate: 0,
                keep_rate: 0,
                parent_keep_rate: 0,
                downline_rate: 0,
              })
            } else { // parent ไม่มี share rate
              this.shareRates.push({
                lottoId: lotto._id,
                enabled: true,
                receive_rate: 100,
                keep_rate: 0,
                parent_keep_rate: 0,
                downline_rate: 0,
              })
            }
          } else if (parentShareRate) { // parent มี share rate
            currentShareRate.keep_rate = parentShareRate.receive_rate - currentShareRate.receive_rate
            currentShareRate.parent_keep_rate = parentShareRate.keep_rate
          }
        }
      } else {
        // เป็นบัญชี Admin
        for (const lotto of lottos) {
          this.shareRates.push({
            lottoId: lotto._id,
            enabled: true,
            receive_rate: 100,
            keep_rate: 0,
            parent_keep_rate: 0,
            downline_rate: 0,
          })
        }
      }

      await this.save()
    }
  }
})

export const User = model<IUser, UserModelType, UserQueryHelpers>('user', userSchema)

export default User

export async function serializeUser(user: IUserDoc, noRate = false) {
  const role = await Role.findById(user.role)

  const parentUser = await getUser(user)

  // เพิ่ม null check เพื่อป้องกัน error หลังเปลี่ยนฐานข้อมูล
  const usedCredit = parentUser?.usedCredit ?? user.usedCredit ?? 0
  const remainCredit = parentUser?.remainCredit ?? user.remainCredit ?? 0
  const totalCredit = parentUser?.totalCredit ?? user.totalCredit ?? 0

  const data = {
    id: user._id,
    username: user.username,
    name: user.name,
    phoneNumber: user.phoneNumber,
    status: user.status,
    usedCredit,
    remainCredit,
    totalCredit,
    role: role ? serializeRole(role) : null,
    type: user.type,
    payRates: [] as Awaited<ReturnType<typeof serializeUserPayRates>>,
    shareRates: [] as Awaited<ReturnType<typeof serializeShareRates>>,
    minMaxRates: [] as Awaited<ReturnType<typeof serializeMinMaxRates>>,
    enableLottos: [] as Awaited<ReturnType<typeof serializeEnableLottos>>,
    lineOaConfigs: [] as any[],
    bankAccounts: [] as any[],
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    lastLogin: user.lastLogin,
  }

  if (noRate === false) {
    data.payRates = Array.isArray(user.payRates) ? serializeUserPayRates(user.payRates as unknown as IUserPayRateDoc[]) : []
    data.shareRates = Array.isArray(user.shareRates) ? serializeShareRates(user.shareRates as unknown as IShareRateDoc[]) : []
    data.minMaxRates = Array.isArray(user.minMaxRates) ? serializeMinMaxRates(user.minMaxRates as unknown as IMinMaxRateDoc[]) : []
    data.enableLottos = Array.isArray(user.enableLottos) ? serializeEnableLottos(user.enableLottos as unknown as IEnableLottoDoc[]) : []
    data.lineOaConfigs = Array.isArray(user.lineOaConfigs) ? serializeLineOaConfigs(user.lineOaConfigs as unknown as ILineOaConfigDoc[]) : []
    data.bankAccounts = Array.isArray(user.bankAccounts) ? await serializeBankAccounts(user.bankAccounts as unknown as IBankAccountDoc[]) : []
  }

  return data
}

export function serializeLineOaConfig(config: ILineOaConfigDoc) {
  return {
    id: config._id.toString(),
    channelAccessToken: config.channelAccessToken,
    channelSecret: config.channelSecret,
    channelId: config.channelId,
    liffId: config.liffId || '',
    webhookUrl: config.webhookUrl || '',
  }
}

export function serializeLineOaConfigs(configs: ILineOaConfigDoc[]) {
  return configs.map(serializeLineOaConfig)
}

export async function serializeBankAccount(account: IBankAccountDoc) {
  try {
    const bank = await Bank.findOne({ code: account.bankCode })
    return {
      id: account._id.toString(),
      bankCode: account.bankCode,
      bankName: bank?.nameTh || account.bankCode,
      accountNumber: account.accountNumber,
      accountNameTh: account.accountNameTh,
      accountNameEn: account.accountNameEn,
      accountName: account.accountNameTh, // Keep for backward compatibility
      default: account.default || false,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
      updatedBy: account.updatedBy?.toString() || null,
    }
  } catch (err: any) {
    console.error('Error serializing bank account:', err)
    // Return with bankCode as fallback if Bank lookup fails
    return {
      id: account._id.toString(),
      bankCode: account.bankCode,
      bankName: account.bankCode,
      accountNumber: account.accountNumber,
      accountNameTh: account.accountNameTh,
      accountNameEn: account.accountNameEn,
      accountName: account.accountNameTh, // Keep for backward compatibility
      default: account.default || false,
      createdAt: account.createdAt,
      updatedAt: account.updatedAt,
      updatedBy: account.updatedBy?.toString() || null,
    }
  }
}

export async function serializeBankAccounts(accounts: IBankAccountDoc[]) {
  return await Promise.all(accounts.map(serializeBankAccount))
}

export async function serializeAssistant(user: IAssistantDoc) {
  return {
    id: user._id,
    username: user.username,
    name: user.name,
    status: user.status,
    type: user.type,
    assistantPermission: user.assistantPermission,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    lastLogin: user.lastLogin,
  }
}

export async function serializeAssistants(users: IAssistantDoc[]) {
  return Promise.all(users.map(serializeAssistant))
}

export function serializeUsers(users: IUserDoc[], noRate = false) {
  return Promise.all(users.map(user => serializeUser(user, noRate)))
}

export async function updateDownlineShareRate(parent: IUserDoc, lottoId: Types.ObjectId) {
  const users = await User.find({
    parent: parent._id,
    'shareRates.lottoId': lottoId
  }).exec()

  const rates: number[] = []
  for (const user of users) {
    const rate = user.shareRates[0]

    if (user.type === UserType.MEMBER) {
      rates.push(rate.keep_rate)
    } else if (user.type === UserType.AGENT) {
      rates.push(rate.receive_rate)
    }
  }

  const maximumRate = Math.max(...rates)

  const rate = parent.shareRates.find(rate => rate.lottoId.toString() === lottoId.toString())
  if (rate) rate.downline_rate = maximumRate

  await parent.save()
}

export function isAssistant(user: IUserDoc): user is IAssistantDoc {
  return user.type === UserType.ASSIT
}

export function isUserType(type: string): type is UserType {
  return type in UserType
}

export function isUserStatus(status: string): status is UserStatus {
  return status in UserStatus
}

export function getUserId(user: IUserDoc) {
  if (isAssistant(user)) return user.parent
  return user._id
}

export async function getUser(user: IUserDoc) {
  const userId = getUserId(user)
  return await User.findById(userId) || user
}
