import { Router, Response } from "express"
import { sessionMiddleware } from "../../../../middleware"
import User, { type IUserDoc } from "../../../../model/user"

const router = Router()

// API สำหรับคำนวณยอดฝากและโปรโมชั่น
router.get("/", sessionMiddleware(), async ({ session, query }: { session: any, query: any }, res: Response) => {
  try {
    const user = await User.findById(session.user.id) as IUserDoc
    const { promotion, amount } = query

    // ตรวจสอบว่ามี promotion ID และ amount
    if (!promotion || !amount) {
      res.status(400).json({ 
        error: 'missing_parameters',
        message: 'กรุณาระบุ promotion และ amount' 
      })
      return
    }

    const depositAmount = Number(amount)
    if (isNaN(depositAmount) || depositAmount <= 0) {
      res.status(400).json({ 
        error: 'invalid_amount',
        message: 'จำนวนเงินไม่ถูกต้อง' 
      })
      return
    }

    // คำนวณโบนัสตาม promotion ID
    let bonusAmount = 0
    let bonusPercent = 0
    let promotionName = ''
    
    switch (promotion) {
      case '109': // EZ Lotto ต้อนรับคอหวย
        bonusPercent = 10 // โบนัส 10%
        bonusAmount = Math.floor(depositAmount * 0.1)
        promotionName = 'EZ Lotto ต้อนรับคอหวย'
        break
      case '110': // โปรโมชั่นพิเศษ
        bonusPercent = 15
        bonusAmount = Math.floor(depositAmount * 0.15)
        promotionName = 'โปรโมชั่นพิเศษ'
        break
      default:
        bonusPercent = 0
        bonusAmount = 0
        promotionName = 'ไม่มีโปรโมชั่น'
    }

    const totalAmount = depositAmount + bonusAmount

    // ส่งข้อมูลการคำนวณกลับไป
    res.json({
      success: true,
      data: {
        deposit_amount: depositAmount,
        bonus_amount: bonusAmount,
        bonus_percent: bonusPercent,
        total_amount: totalAmount,
        promotion_id: promotion,
        promotion_name: promotionName,
        calculation_html: `
          <div class="deposit-calculation">
            <div class="row">
              <div class="col-6">ยอดฝาก:</div>
              <div class="col-6 text-right">${depositAmount.toLocaleString()} บาท</div>
            </div>
            <div class="row">
              <div class="col-6">โบนัส (${bonusPercent}%):</div>
              <div class="col-6 text-right text-success">+${bonusAmount.toLocaleString()} บาท</div>
            </div>
            <hr>
            <div class="row font-weight-bold">
              <div class="col-6">ยอดรวม:</div>
              <div class="col-6 text-right text-primary">${totalAmount.toLocaleString()} บาท</div>
            </div>
          </div>
        `
      }
    })

  } catch (error) {
    console.error('Deposit calculation error:', error)
    res.status(500).json({ 
      error: 'server_error',
      message: 'เกิดข้อผิดพลาดในระบบ' 
    })
  }
})

export default router
