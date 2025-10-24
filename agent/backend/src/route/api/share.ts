import { Router } from 'express'
import authMiddleware from '../../middleware/auth'
import User, { type IUserDoc, UserType, getUser, serializeUsers } from '../../models/user'
import { Types } from 'mongoose'

type RateForSave = {
  userId: string
  rateId: string | null
  lottoId: string
  value: number
}

const route = Router()

route.get('/view', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)

  const { lottoId, userId } = req.query

  if (!userId || !lottoId) return res.status(400).json({ success: false, error: 'parameter missing' })

  if (userId !== parentUser._id.toString()) {
    const [{ isChild }] = await User.aggregate([
      {
        $match: {
          _id: parentUser._id
        }
      },
      {
        $graphLookup: {
          from: "users",
          startWith: "$_id",
          connectFromField: "_id",
          connectToField: "parent",
          as: "allDescendants"
        }
      },
      {
        $match: {
          "allDescendants._id": Types.ObjectId.createFromHexString(userId.toString())
        }
      },
      {
        $project: {
          isChild: {
            $cond: {
              if: {
                $gt: [
                  {
                    $size: "$allDescendants"
                  },
                  0
                ]
              },
              then: true,
              else: false
            }
          }
        }
      }
    ])

    if (!isChild) return res.status(400).json({ success: false, error: 'permission denied' })
  }

  const downline = await User.aggregate([
    {
      $match: {
        _id: {
          $in: [
            Types.ObjectId.createFromHexString(userId.toString())
          ]
        }
      }
    },
    {
      $graphLookup: {
        from: "users",
        startWith: "$parent",
        connectFromField: "parent",
        connectToField: "_id",
        depthField: "level",
        as: "parentObj"
      }
    },
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "_id",
        as: "me"
      }
    },
    {
      $project: {
        parentObj: {
          $concatArrays: ["$parentObj", "$me"]
        }
      }
    },
    {
      $unwind: "$parentObj"
    },
    {
      $sort: {
        level: -1
      }
    },
    {
      $replaceRoot:
      {
        newRoot: "$parentObj"
      }
    }
  ])

  const children = await User.find({
    parent: Types.ObjectId.createFromHexString(userId.toString())
  })

  res.json({
    downline: await serializeUsers(downline),
    children: await serializeUsers(children),
  }).end()
})


route.post('/multiple', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc

  const type = req.body.type as string
  const rates = req.body.values as RateForSave[]

  const changeUser: IUserDoc[] = []

  const users = await User.find({
    _id: {
      $in: rates.map(rate => Types.ObjectId.createFromHexString(rate.userId))
    },
    type: type,
  })

  await Promise.all(users.map(async user => {
    const rate = rates.find(rate => rate.userId === user._id.toString())
    if (!rate) return

    // if (user.parent && parentUser._id.toString() !== user.parent?.toString()) return

    const shareRate = user.shareRates.find((r) => r.lottoId?.toString() === rate.lottoId)
    if (shareRate) {
      await user.updateShareRate(rate.lottoId, Number(rate.value))
      user.updatedAt = new Date()
      user.updatedBy = currentUser._id
      await user.save()
      changeUser.push(user)
    }
  }))

  res.send(await serializeUsers(changeUser))
})


route.post('/multiple/copy', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const users = req.body.users as string[]
  const sourceLottoId = req.body.source as string
  const targetLottoIds = req.body.targets as string[]

  const changeUser: IUserDoc[] = []

  const userObjs = await User.find({
    _id: {
      $in: users
    },
  })

  await Promise.all(userObjs.map(async user => {
    // if (user.parent && parentUser._id.toString() !== user.parent?.toString()) return

    const sourceRate = user.shareRates.find(rate => rate.lottoId.toString() === sourceLottoId)
    if (!sourceRate) return

    const sourceValue = user.type === UserType.MEMBER ? sourceRate.keep_rate : sourceRate.receive_rate

    for (const targetLottoId of targetLottoIds) {
      const shareRate = user.shareRates.find((r) => r.lottoId?.toString() === targetLottoId)
      if (shareRate) await user.updateShareRate(targetLottoId, sourceValue)
    }

    user.updatedAt = new Date()
    user.updatedBy = currentUser._id
    await user.save()
    changeUser.push(user)
  }))

  res.send(await serializeUsers(changeUser))
})

export default route
