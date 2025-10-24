import { Router } from "express"
import depositCallbackRoutes from "./callback/deposit"

const router = Router()

router.use("/callback/deposit", depositCallbackRoutes)

export default router
