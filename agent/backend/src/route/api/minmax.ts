import { Router } from 'express'
import authMiddleware from '../../middleware/auth'
import { type IMinMaxRate } from '../../models/minMax'
import User, { getUser, type IUserDoc, serializeUsers } from '../../models/user'
import { Types } from 'mongoose'
import { RateNameObject } from '../../models/payRate'

const route = Router()

type UserRate = {
  userId: string
  rateId: string
  lottoId: string
  min: IMinMaxRate['min']
  max: IMinMaxRate['max']
}

route.post('/multiple', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)
  const body = req.body as UserRate[]

  const changeUser: IUserDoc[] = []

  for (const rate of body) {
    const user = await User.findById(rate.userId)
    if (!user) continue

    if (user.parent && parentUser._id.toString() !== user.parent?.toString()) continue

    const minMaxRate = user.minMaxRates.find((r) => r.lottoId.toString() === rate.lottoId)
    if (!minMaxRate) {
      const minMax = {
        lottoId: Types.ObjectId.createFromHexString(rate.lottoId),
        enabled: true,
        min: rate.min,
        max: rate.max,
      }

      user.minMaxRates.push(minMax)
      await user.save()
    } else {
      minMaxRate.min = rate.min
      minMaxRate.max = rate.max
      await user.save()
    }

    changeUser.push(user)
  }

  res.send(await serializeUsers(changeUser))
})

route.post('/multiple/copy', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)
  const users = req.body.users as string[]
  const sourceLottoId = req.body.source as string
  const targetLottoIds = req.body.targets as string[]

  const changeUser: IUserDoc[] = []

  for (const userId of users) {
    const user = await User.findById(userId)
    if (!user) continue

    if (user.parent && parentUser._id.toString() !== user.parent?.toString()) continue

    const sourceRate = user.minMaxRates.find((r) => r.lottoId.toString() === sourceLottoId)
    if (!sourceRate) {
      const minMax = {
        lottoId: Types.ObjectId.createFromHexString(sourceLottoId),
        enabled: true,
        min: RateNameObject(1),
        max: RateNameObject(10000),
      }
      user.minMaxRates.push(minMax)

      for (const targetLottoId of targetLottoIds) {
        const target = user.minMaxRates.find((r) => r.lottoId.toString() === targetLottoId)
        if (!target) {
          user.minMaxRates.push({ ...minMax, lottoId: targetLottoId })
        } else {
          target.min = minMax.min
          target.max = minMax.max
        }
      }
    } else {
      for (const targetLottoId of targetLottoIds) {
        const target = user.minMaxRates.find((r) => r.lottoId.toString() === targetLottoId)
        if (!target) {
          user.minMaxRates.push({ ...sourceRate, lottoId: targetLottoId })
        } else {
          target.min = sourceRate.min
          target.max = sourceRate.max
        }
      }
    }

    await user.save()
    changeUser.push(user)
  }

  res.send(await serializeUsers(changeUser))
})

export default route
