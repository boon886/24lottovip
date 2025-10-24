import { type HydratedDocument, Types, Schema, type Model, model } from 'mongoose'
import User, { IUserDoc } from './user'

type IDeposit = {
  owner: Types.ObjectId
  referenceId: string
  transactionId: string
  status: string
  amount: number
  depositAmount: number
  qrcode: string
  bankAccountNumber: string
  bankAccountName: string
  bankName: string
  bankCode: string
  promptpayNumber: string
  expireDate: Date
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface IDepositMethods {
  getOwner(): Promise<IUserDoc | null>
}

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
interface UserQueryHelpers { }

type THydratedUserDocument = HydratedDocument<IDeposit> & IDepositMethods & {
  // payRates?: Types.DocumentArray<IDepositPayRateDoc>
  // shareRates?: Types.DocumentArray<IShareRateDoc>
  // minMaxRates?: Types.DocumentArray<IMinMaxRateDoc>
  // enableLottos?: Types.DocumentArray<IEnableLottoDoc>
}

export type IDepositDoc = THydratedUserDocument

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type UserModelType = Model<IDeposit, UserQueryHelpers, IDepositMethods, {}, IDepositDoc>

const depositSchema = new Schema<IDeposit, UserModelType, IDepositMethods, UserQueryHelpers>({
  owner: { type: Schema.Types.ObjectId, allowNull: true, index: true },
  referenceId: { type: String, required: true, index: true },
  transactionId: { type: String, required: true, index: true },
  status: { type: String, default: "pending" },
  amount: { type: Number, required: true },
  depositAmount: { type: Number, required: true },
  qrcode: { type: String, allowNull: true },
  bankAccountNumber: { type: String, allowNull: true },
  bankAccountName: { type: String, allowNull: true },
  bankName: { type: String, allowNull: true },
  bankCode: { type: String, allowNull: true },
  promptpayNumber: { type: String, allowNull: true },
  expireDate: { type: Date, allowNull: true },
}, {
  methods: {
    async getOwner() {
      return await User.findById(this.owner)
    }
  }
})


export const Deposit = model<IDeposit, UserModelType, UserQueryHelpers>('deposit', depositSchema)

export default Deposit
