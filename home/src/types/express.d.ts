import { ObjectId } from "mongodb"

declare module "express-session" {
  interface SessionData {
    user: any
    // user: {
    //   id: ObjectId
    //   username: string
    //   balance: number
    // }
    register: {
      verified: boolean
      phoneNumber: string
      otpCode: string
    }
  }
}

export {}
