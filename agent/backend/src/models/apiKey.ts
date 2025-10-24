import { HydratedDocument, Types, Schema, Model, model } from 'mongoose';

export enum ApiKeyStatus {
  NORMAL = 'normal',
  REVOKED = 'revoked',
}

export interface IApiKey {
  owner: Types.ObjectId
  key: string
  secret: string
  status: ApiKeyStatus
  createdAt: Date
  createdBy: Types.ObjectId | null
  lastUsed?: Date | null
  revokedAt?: Date | null
  revokedBy?: Types.ObjectId | null
}

export type IApiKeyDoc = HydratedDocument<IApiKey>

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
type TApiKeyModel = Model<IApiKey, {}, {}, {}, IApiKeyDoc>

const apiKeySchema = new Schema<IApiKey, TApiKeyModel>({
  owner: { type: Schema.Types.ObjectId, required: true, index: true },
  key: { type: String, required: true, index: true },
  secret: { type: String, default: '' },
  status: { type: String, default: ApiKeyStatus.NORMAL },
  createdAt: { type: Date, default: Date.now },
  createdBy: { type: Schema.Types.ObjectId, allowNull: true },
  lastUsed: { type: Date, allowNull: true },
  revokedAt: { type: Date, allowNull: true },
  revokedBy: { type: Schema.Types.ObjectId, allowNull: true },
})

export const ApiKey = model<IApiKey, TApiKeyModel>('apikeys', apiKeySchema)

export default ApiKey

export function serializeApiKey(apiKey: IApiKeyDoc) {
  return {
    id: apiKey._id,
    key: apiKey.key,
    secret: apiKey.secret,
    status: apiKey.status,
    createdAt: apiKey.createdAt,
    createdBy: apiKey.createdBy,
    lastUsed: apiKey.lastUsed,
    revokedAt: apiKey.revokedAt,
    revokedBy: apiKey.revokedBy,
  }
}

export function serializeApiKeys(keys: IApiKeyDoc[]) {
  return keys.map(serializeApiKey)
}
