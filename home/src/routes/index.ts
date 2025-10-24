import { Router } from "express"
import checkForLogin from "./api/login/checkForLogin"
import loginCheck from "./api/login/loginCheck"
import logout from "./api/account/logout"
import requestOtp from "./api/register/requestOtp"
import verifyOtp from "./api/register/verifyOtp"
import createUser from "./api/register/createUser"
import playLobby from "./api/account/play"
import sms from "./callback/sms"
import lottoRounds from "./lotto/rounds"
import accountRoutes from "./api/account"
import webhookRoutes from "./webhook"

const router = Router()

router.use("/_ajax_/v3/check-for-login", checkForLogin)
router.use("/_ajax_/v3/register/request-otp", requestOtp)
router.use("/_ajax_/v3/register/verify-otp", verifyOtp)
router.use("/_ajax_/v3/register/create-user", createUser)
router.use("/account/lobby/play", playLobby)
router.use("/login-json-check", loginCheck)
router.use("/logout", logout)
router.use("/callback/v1/sms", sms)
router.use("/lotto/rounds", lottoRounds)
router.use("/account", accountRoutes)

router.use("/webhook", webhookRoutes)

export default router
