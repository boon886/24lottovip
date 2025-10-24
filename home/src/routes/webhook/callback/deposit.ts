import { Router, Request, Response } from "express"
import Deposit from "../../../model/deposit"
import { verifyClientId, verifyMerchantId } from "../../../modules/flashpay"
import { io } from "../../../server"

const router = Router()

router.post("/:transactionId", async (req: Request, res: Response): Promise<any> => {
  console.log('Callback:', req.body)

  if (verifyClientId(req.body.clientId) === false && verifyMerchantId(req.body.merchantId) === false)
    return res.status(404).json({ message: 'Invalid request' })

  if (req.params.transactionId === 'null') return res.status(404).json({ message: 'Transaction not found' })
  
  const deposit = await Deposit.findOne({ transactionId: req.params.transactionId })
  if (!deposit) return res.status(404).json({ message: 'Transaction not found' })
    
  if (deposit.status === req.body.expire) {
    await deposit.updateOne({
      status: req.body.status,
    })

    const owner = await deposit.getOwner()
    owner?.getSocketChannel().emit('message', { type: 'deposit_updated', data: { id: deposit.id.toString(), transition: req.body.status, web_user_id: deposit.owner.toString(), message: "<span class=\"-title-alert\">ฝาก</span><span class=\"d-block -detail-alert\">ทำรายการ<b>ฝาก</b>ไม่สำเร็จ</span>" } })
    return res.json({ message: 'Success update' })
  }

  if (deposit.status === 'completed') {
    const { user } = req.session


  }

  return res.json({})
})

export default router
