import { Router } from "express"
import { registerRequestOTPSchema } from "../../../schema"
import { getDBCollection } from "../../../modules/database"
import { generateOTPToken } from "../../../modules/utils"

const router = Router()

router.post("/", async (req, res) => {
  const { phoneNumber } = await registerRequestOTPSchema.parseAsync(req.body)
  const col = await getDBCollection(req.app.locals.database, "users")
  const query = await col.findOne({
    username: phoneNumber || "",
  })

  if (query) {
    res.status(400).json({
      children: {
        phoneNumber: {
          errors: ["User has already registered"],
        },
        termAndCondition: [],
      },
    })
    return
  }

  const token = generateOTPToken().toString()
  
  // ใน development mode ให้ bypass การส่ง SMS
  let smsResult = true
  
  // if (process.env.NODE_ENV === "production") {
    // Production: ส่ง SMS จริง
    smsResult = await req.app.locals.sms.sendSms(
      phoneNumber,
      `OTP ของท่านคือ ${token}\nกรุณาอย่าแชร์ OTP ให้กับท่านอื่นโดยเด็ดขาด`
    )
  // } else {
  //   // Development: แสดง OTP ใน console แทนการส่ง SMS
  //   console.log(`🔐 [DEV MODE] OTP for ${phoneNumber}: ${token}`)
  //   smsResult = true // bypass สำเร็จเสมอ
  // }

  if (!smsResult) {
    res.status(400).json({
      children: {
        phoneNumber: {
          errors: ["Send OTP failed"],
        },
        termAndCondition: [],
      },
    })
    return
  }

  req.session.register = {
    phoneNumber,
    otpCode: token,
    verified: false,
  }

  res.json([])
})

export default router
