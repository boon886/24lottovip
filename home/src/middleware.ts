import { Request, Response, NextFunction } from "express"
import User from "./model/user"

export const sessionMiddleware = (redirect: boolean = false) => {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    if (req.session.user) {
      const user = await User.findById(req.session.user.id)
      if (user) {
        req.session.user = {
          ...user.toJSON(),
          id: user._id,
        }
      }
    }

    if (redirect && !req.session.user) {
      res.redirect("/")
    } else {
      next()
    }
  }
}
