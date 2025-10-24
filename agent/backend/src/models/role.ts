import { HydratedDocument, ObjectId, Schema, model } from 'mongoose';
import type { NameObject } from '../utils/name';

export enum RoleStatus {
  NORMAL = 0,
  SUSPEND = 1
}

export enum RoleType {
  ADMIN = 'admin',
  AGENT = 'agent',
  MEMBER = 'member',
}

export interface IRole {
  level: number
  parent: ObjectId | null
  name: NameObject
  type: RoleType
  status: RoleStatus
}

export type IRoleDoc = HydratedDocument<IRole>

const roleSchema = new Schema<IRole>({
  level: { type: Number, required: true },
  parent: { type: String, allowNull: true },
  name: {
    th: { type: String, required: true },
    en: { type: String, required: true },
  },
  type: { type: String, default: RoleType.MEMBER },
  status: { type: Number, default: RoleStatus.NORMAL },
})

export const Role = model<IRole>('roles', roleSchema)

export default Role

export function serializeRole(role: IRoleDoc) {
  return {
    id: role._id,
    level: role.level,
    name: role.name,
    type: role.type,
    status: role.status,
  }
}

export async function serializeRoles(roles: IRoleDoc[]) {
  return await Promise.all(roles.map(serializeRole))
}
