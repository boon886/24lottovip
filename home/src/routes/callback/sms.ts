import { Router, Request, Response } from "express"

const router = Router()

router.post("/", async (req: Request, res: Response) => {
  console.log(req.body)
  res.send(`${req.body.Transaction} ${req.body.Status} ${req.body.Time}`)
})

export default router
