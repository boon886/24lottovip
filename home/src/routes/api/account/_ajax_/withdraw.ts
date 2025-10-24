import { Router, Response } from "express"
import crypto from "crypto"
import { isPast, parseISO } from "date-fns"
import { convertBankName, createDeposit } from "../../../../modules/flashpay"
import Deposit from "../../../../model/deposit"
import { url } from "../../../../utils/url"
import { sessionMiddleware } from "../../../../middleware"
import User, { type IUserDoc } from "../../../../model/user"

const router = Router()

router.get("/", sessionMiddleware(), async ({ session, query }, res: Response) => {
  res.render('account/withdraw', { user: session.user })
})

// router.get("/", sessionMiddleware(), async ({ session, query }, res: Response) => {
//   const user = await User.findById(session.user.id) as IUserDoc

//   if (query.action === 'cancel') {
//     // Cancel transaction
//     const deposit = await Deposit.findOne({ status: 'pending', owner: user._id.toString() })
//     await deposit?.updateOne({
//       status: 'cancel',
//     })

//     return res.render('account/withdraw-cancel', { user: user })
//   }

//   if (typeof query.id !== 'undefined') {
//     const deposit = await Deposit.findOne({ transactionId: query.id })
//     if (!deposit) return res.redirect('/account/_ajax_/deposit')

//     console.log(deposit)
//     // Fetch current transaction
//     return res.render('account/deposit-process', { user: user, deposit: {
//       ...deposit.toJSON(),
//       id: deposit.id,
//       expireDate: Math.round(deposit.expireDate.getTime() / 1000),
//     } })
//   }

//   const deposit = await Deposit.findOne({ status: 'pending', owner: user._id })
//   if (deposit) {
//     if (!isPast(deposit.expireDate))
//       return res.redirect('/account/_ajax_/deposit?id=' + deposit.transactionId)

//     await deposit.updateOne({
//       status: 'cancel',
//     })
//   }

//   res.render('account/deposit', { user: user })
// })

// router.post("/", sessionMiddleware(), async ({ session, body }: { session: any, body: any }, res: Response) => {
//   const { deposit } = body

//   // Verify??
//   // deposit._token
//   const user = await User.findById(session.user.id) as IUserDoc

//   const transactionId = crypto.randomBytes(16).toString('hex')
//   const bankName = convertBankName(user.bankAccount.bankName)

//   try {
//     const result = await createDeposit({
//       transactionId,
//       bankName,
//       bankAccountNumber: user.bankAccount.accountNumber,
//       name: user.bankAccount.accountName,
//       amount: Number(deposit.amount),
//       callbackUrl: url('/webhook/callback/deposit', transactionId), // 'https://webhook.site/9edb8e96-b83d-4e8e-ae1b-7f1135144562',
//       type: 'QR',
//       // type: 'TRANSFER',
//     })

//     if (result.status === 'success') {
//       const depositInstance = await Deposit.create({
//         transactionId,
//         owner: user.id,
//         referenceId: result.data.referenceId,
//         status: result.data.status,
//         amount: Number(result.data.amount),
//         depositAmount: Number(result.data.amount),
//         qrcode: result.qrcode,
//         bankAccountNumber: result.data.bankAccountNumber,
//         bankAccountName: result.data.bankAccountName,
//         bankName: result.data.bankName,
//         bankCode: result.data.bankCode,
//         promptpayNumber: result.data.promptpayNumber,
//         expireDate: parseISO(result.data.expireDate),
//       })
//       res.redirect('/account/_ajax_/deposit?id=' + depositInstance.transactionId)
//     } else {
//       console.error(result)
//       res.status(500).json({ message: 'Failed to create deposit' })
//     }
//   } catch (err) {
//     console.error(err)
//     res.status(500).json({ message: 'System error' })
//   }
// })

export default router
