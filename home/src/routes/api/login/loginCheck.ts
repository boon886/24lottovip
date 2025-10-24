import { Router } from "express"
import { getDBCollection } from "../../../modules/database"
import { loginSchema } from "../../../schema"
import { compare } from "bcrypt"
import User from "../../../model/user"

const router = Router()

router.post("/", async (req, res) => {
  const body = await loginSchema.parseAsync(req.body)

  const user = await User.findOne({
    username: body.username,
  })

  if (!user) {
    res.status(401).json({
      success: false,
      message: "Username not exist.",
    })
    return
  }

  if (!(await compare(body.password, user.password))) {
    res.status(401).json({
      success: false,
      message: "Invalid credential.",
    })
    return
  }

  await user.updateOne({
    lastLogin: new Date(),
  })

  console.log(user)
  req.session.user = {
    ...user.toJSON(),
    id: user._id,
  }

  res.json({
    success: true,
    username: user.username,
  })
})

export default router
