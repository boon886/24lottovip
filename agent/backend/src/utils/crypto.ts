import { compare, hash, } from 'bcryptjs'

const saltRounds = 10

export async function passwordHash(password: string) {
  return await hash(password, saltRounds)
}

export async function passwordVerify(password: string, hash: string) {
  return await compare(password, hash)
}
