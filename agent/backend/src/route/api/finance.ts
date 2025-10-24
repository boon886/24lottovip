import { Router } from 'express'
import User, { getUser, IUserDoc } from "../../models/user"
import authMiddleware from '../../middleware/auth';

const route = Router()

route.get('/transfer-history', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)

  const history = await User.aggregate([
    {
      $match: {
        parent: parentUser._id
      }
    },
    {
      $lookup: {
        from: "user_credit_histories",
        localField: "_id",
        foreignField: "target",
        as: "creditHistories"
      }
    },
    {
      $unwind:
        "$creditHistories"
    },
    {
      $lookup: {
        from: "roles",
        localField: "role",
        foreignField: "_id",
        as: "roles"
      }
    },
    {
      $project:
      {
        _id: "$creditHistories._id",
        target: "$creditHistories.target",
        targetUsername:
          "$creditHistories.targetUsername",
        targetName: "$name",
        targetRole: {
          $first: "$roles"
        },
        old_credit: "$creditHistories.old_credit",
        new_credit: "$creditHistories.new_credit",
        change_credit:
          "$creditHistories.change_credit",
        note: "$creditHistories.note",
        timestamp: "$creditHistories.timestamp"
      }
    },
    {
      $sort: {
        timestamp: -1,
      }
    }
  ])

  res.json(history)
})

export default route
