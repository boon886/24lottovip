import { HydratedDocument, Schema, model } from 'mongoose'

export enum BankType {
  BANK = 'bank',
  PROMPTPAY = 'promptpay',
  EWALLET = 'ewallet',
  MERCHANT = 'merchant',
}

export interface IBank {
  code: string
  nameTh: string
  nameEn: string
  type: BankType
}

export type IBankDoc = HydratedDocument<IBank>

const bankSchema = new Schema<IBank>({
  code: { type: String, required: true, unique: true, index: true },
  nameTh: { type: String, required: true },
  nameEn: { type: String, required: true },
  type: { type: String, enum: Object.values(BankType), default: BankType.BANK, index: true },
}, {
  timestamps: true,
  collection: 'banks',
})

export const Bank = model<IBank>('Bank', bankSchema)

export default Bank

export function serializeBank(bank: IBankDoc) {
  return {
    id: bank._id.toString(),
    code: bank.code,
    nameTh: bank.nameTh,
    nameEn: bank.nameEn,
    type: bank.type,
  }
}

export function serializeBanks(banks: IBankDoc[]) {
  return banks.map(serializeBank)
}

