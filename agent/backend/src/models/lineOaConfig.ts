import { Schema, model, type Model, type HydratedDocument } from 'mongoose'

export interface ILineOaConfig {
  channelAccessToken: string
  channelSecret: string
  channelId: string
  liffId?: string
  webhookUrl?: string
  bankName?: string
  accountNumber?: string
  accountName?: string
  createdAt: Date
  updatedAt: Date
  updatedBy?: string
}

export type ILineOaConfigDoc = HydratedDocument<ILineOaConfig>

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type TLineOaConfigModel = Model<ILineOaConfig, {}, {}, {}, ILineOaConfigDoc>

const lineOaConfigSchema = new Schema<ILineOaConfig, TLineOaConfigModel>({
  channelAccessToken: { type: String, required: true },
  channelSecret: { type: String, required: true },
  channelId: { type: String, required: true },
  liffId: { type: String, default: '' },
  webhookUrl: { type: String, default: '' },
  bankName: { type: String, default: '' },
  accountNumber: { type: String, default: '' },
  accountName: { type: String, default: '' },
  updatedBy: { type: String, default: '' },
}, { 
  timestamps: true,
  collection: 'lineoa_configs'
})

export const LineOaConfig = model<ILineOaConfig, TLineOaConfigModel>('LineOaConfig', lineOaConfigSchema)

export function serializeLineOaConfig(config: ILineOaConfigDoc) {
  return {
    id: config._id.toString(),
    channelAccessToken: config.channelAccessToken,
    channelSecret: config.channelSecret,
    channelId: config.channelId,
    liffId: config.liffId || '',
    webhookUrl: config.webhookUrl || '',
    bankName: config.bankName || '',
    accountNumber: config.accountNumber || '',
    accountName: config.accountName || '',
    createdAt: config.createdAt,
    updatedAt: config.updatedAt,
    updatedBy: config.updatedBy || '',
  }
}

export default LineOaConfig

