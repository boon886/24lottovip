import { Router, Request, Response } from "express"
import { getDBCollection } from "../../../modules/database"
import { checkForLoginSchema } from "../../../schema"

const router = Router()

router.post("/", async (req: Request, res: Response) => {
  const body = await checkForLoginSchema.parseAsync(req.body)
  const col = await getDBCollection(req.app.locals.database, "users")
  const query = await col.findOne({
    username: body.phoneNumber,
  })
  res.json({
    is_passcode: !!query,
  })
})

export default router
