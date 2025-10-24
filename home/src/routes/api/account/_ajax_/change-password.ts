import { Router, Response } from "express"
import { sessionMiddleware } from "../../../../middleware"

const router = Router()

router.get("/", sessionMiddleware(), async ({ session }, res: Response) => {
  res.render('account/change-password', { user: session.user })
})

export default router
