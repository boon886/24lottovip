import { Router } from "express"
import { registerVerifyOTPSchema } from "../../../schema"

const router = Router()

router.post("/", async (req, res) => {
  // Debug logging
  console.log("📨 [VERIFY OTP] Request received")
  console.log("📨 [VERIFY OTP] Request body:", req.body)
  console.log("📨 [VERIFY OTP] Session:", req.session?.register)
  console.log("📨 [VERIFY OTP] Headers:", req.headers)
  
  try {
    var { phoneNumber, otp } = await registerVerifyOTPSchema.parseAsync(
      req.body
    )
    console.log("✅ [VERIFY OTP] Schema validation passed")
    console.log(`   - phoneNumber: ${phoneNumber}`)
    console.log(`   - otp: ${otp}`)
  } catch (error) {
    console.log("❌ [VERIFY OTP] Schema validation error:", error)
    res.status(400).json({
      children: {
        otp: {
          errors: ["Invalid request format"],
        },
        termAndCondition: [],
      },
    })
    return
  }

  // ตรวจสอบว่า phoneNumber และ otp มีค่าหรือไม่
  if (!phoneNumber || !otp) {
    console.log("❌ [VERIFY OTP] Missing phoneNumber or otp")
    console.log(`   - phoneNumber: ${phoneNumber}`)
    console.log(`   - otp: ${otp}`)
    res.status(400).json({
      children: {
        otp: {
          errors: ["กรุณากรอกข้อมูลให้ครบถ้วน"],
        },
        termAndCondition: [],
      },
    })
    return
  }

  if (!req.session || !req.session.register) {
    console.log("❌ [VERIFY OTP] Invalid session - no session or register data")
    res.status(400).json({
      children: {
        otp: {
          errors: ["Invalid session"],
        },
        termAndCondition: [],
      },
    })
    return
  }

  const register = req.session.register
  if (register.verified || register.phoneNumber !== phoneNumber) {
    console.log("❌ [VERIFY OTP] Invalid phone number or already verified")
    console.log(`   - Verified: ${register.verified}`)
    console.log(`   - Session phone: ${register.phoneNumber}`)
    console.log(`   - Request phone: ${phoneNumber}`)
    res.status(400).json({
      children: {
        otp: {
          errors: ["Invalid phone number or already verified"],
        },
        termAndCondition: [],
      },
    })
    return
  }

  if (otp !== req.session.register.otpCode) {
    console.log("❌ [VERIFY OTP] Invalid OTP code")
    console.log(`   - Session OTP: ${req.session.register.otpCode}`)
    console.log(`   - Request OTP: ${otp}`)
    console.log(`   - OTP type - Session: ${typeof req.session.register.otpCode}, Request: ${typeof otp}`)
    await new Promise((r) => req.session.destroy(r))
    res.status(400).json({
      children: {
        otp: {
          errors: ["Invalid OTP. Please reload webpage and try again later"],
        },
        termAndCondition: [],
      },
    })
    return
  }

  console.log("✅ [VERIFY OTP] OTP verified successfully")
  req.session.register.verified = true
  res.json([])
})

export default router
