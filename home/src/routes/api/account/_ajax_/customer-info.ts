import { Router, Response } from "express"
import { sessionMiddleware } from "../../../../middleware"

const router = Router()

router.get("/", sessionMiddleware(), async ({ session, query }, res: Response) => {
  if (query.isMobileView) {
    return res.render("account/mobile/customer-info", { user: session.user })
  }

  res.render("account/customer-info", { user: session.user })
})

export default router
