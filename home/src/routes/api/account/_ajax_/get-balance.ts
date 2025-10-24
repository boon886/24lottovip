import { Router, Response } from "express"
import { sessionMiddleware } from "../../../../middleware"

const router = Router()

router.get("/", sessionMiddleware(), async ({ session }, res: Response) => {
  res.send(`<span class="text-green-lighter">${(session.user.remainCredit || 0).toLocaleString()}</span>`)
})

export default router
