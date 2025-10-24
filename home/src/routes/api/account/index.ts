import { Router } from "express"
import depositRoute from "./_ajax_/deposit"
import depositCalculateRoute from "./_ajax_/deposit-calculate"
import withdrawRoute from "./_ajax_/withdraw"
import getBalanceRoute from './_ajax_/get-balance'
import customerInfoRoute from './_ajax_/customer-info'
import changePasswordRoute from './_ajax_/change-password'
import customerBillHistoryRoute from './_ajax_/customer-bill-history'

const router = Router()

router.use("/_ajax_/deposit", depositRoute)
router.use("/_ajax_/deposit-calculate", depositCalculateRoute)
router.use("/_ajax_/withdraw", withdrawRoute)
router.use("/_ajax_/get-balance", getBalanceRoute)
router.use("/_ajax_/customer-info", customerInfoRoute)
router.use("/_ajax_/change-password", changePasswordRoute)
router.use("/_ajax_/customer-bill-history", customerBillHistoryRoute)

export default router
