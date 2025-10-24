import { type IUserDoc } from "../models/user"

declare module "express-session" {
  interface SessionData {
    captcha: string
    user: IUserDoc
  }
}

export { }
