import { Router, Request, Response } from "express"
import { sign } from "jsonwebtoken"
import { lobbyPlaySchema } from "../../../schema"

const router = Router()

router.get("/", async (req: Request, res: Response) => {
  const query = await lobbyPlaySchema.parseAsync(req.query)

  if (!req.session?.user) return res.redirect("/")
  
  // Generate token
  const token = sign(
    {
      userId: req.session.user.id,
      username: req.session.user.username,
      gameId: query.channelCode,
      metadata: query.metadata,
    },
    process.env.LOBBY_JWT_SECRET!,
    {
      algorithm: "HS384",
      expiresIn: "1m",
    }
  )

  // กำหนด lobby URL จาก environment variable หรือใช้ default
  const lobbyUrl = process.env.LOBBY_URL || "http://localhost:4002"
  console.log(`[${process.env.NODE_ENV?.toUpperCase() || 'DEV'}] Redirecting to lobby: ${lobbyUrl}`)

  res.redirect(`${lobbyUrl}/?token=${token}`)
})

export default router
