import { sign as signJWT } from 'jsonwebtoken'

export function sign(payload: any, secret: string) {
  const signature = signJWT(payload, secret)
  return signature
}
