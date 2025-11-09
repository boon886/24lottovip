import { Router } from 'express'
import authMiddleware from '../../middleware/auth'
import PayRate, { RateNameObject, serializePayRate } from '../../models/payRate'
import { IUserPayRateLotto } from '../../models/userPayRate'
import User, { type IUserDoc, getUser, serializeUsers } from '../../models/user'
import { Types } from 'mongoose'

type UserRate = {
  userId: string
  rateId: string
  lottoId: string
  rate: IUserPayRateLotto['rate']
  commission: IUserPayRateLotto['commission']
}

const route = Router()

route.get('/', authMiddleware, async (req, res) => {
  const { lottoId } = req.query

  const payrates = await PayRate.find({
    lottoId,
  })

  res.json(await Promise.all(payrates.map(serializePayRate))).end()
})

route.get('/default', authMiddleware, async (req, res) => {
  const payrates = await PayRate.find({})

  res.json(await Promise.all(payrates.map(serializePayRate))).end()
})

route.post('/multiple', authMiddleware, async (req, res) => {
  try {
    const parentUser = await getUser(req.session.user as IUserDoc)
    const body = req.body as UserRate[]

    // Validate request body
    if (!Array.isArray(body)) {
      return res.status(400).json({
        success: false,
        error: 'invalid_request_body',
        message: 'Request body must be an array'
      }).end()
    }

    const changeUser: IUserDoc[] = []

    for (const rate of body) {
      try {
        // Validate required fields
        if (!rate.userId || !rate.rateId || !rate.lottoId) {
          console.warn('⚠️ Missing required fields:', rate)
          continue
        }

        const user = await User.findById(rate.userId)
        if (!user) {
          console.warn(`⚠️ User not found: ${rate.userId}`)
          continue
        }

        if (user.parent && parentUser._id.toString() !== user.parent?.toString()) {
          console.warn(`⚠️ User ${rate.userId} is not a child of ${parentUser._id}`)
          continue
        }

        const payRate = user.payRates.find((r) => r.rateId && r.rateId.toString() === rate.rateId)
        if (payRate) {
          const lottoRate = payRate.lottos.find((r) => r.lottoId && r.lottoId.toString() === rate.lottoId)

          if (!lottoRate) {
            const pay = {
              lottoId: Types.ObjectId.createFromHexString(rate.lottoId),
              enabled: true,
              rate: rate.rate || {},
              commission: rate.commission || {},
            }

            payRate.lottos.push(pay)
          } else {
            lottoRate.rate = rate.rate || lottoRate.rate
            lottoRate.commission = rate.commission || lottoRate.commission
          }

          await user.save()
          changeUser.push(user)
        } else {
          const defaultRate = await PayRate.findById(rate.rateId)
          if (!defaultRate) {
            console.warn(`⚠️ PayRate not found: ${rate.rateId}`)
            continue
          }

          const lottoRate = defaultRate.lottos.find((r) => r.lottoId && r.lottoId.toString() === rate.lottoId)

          if (lottoRate) {
            lottoRate.rate = rate.rate || lottoRate.rate
            lottoRate.commission = rate.commission || lottoRate.commission
          }

          user.payRates.push({
            rateId: Types.ObjectId.createFromHexString(rate.rateId),
            name: defaultRate.name,
            enabled: defaultRate.enabled,
            default: defaultRate.default,
            lottos: defaultRate.lottos,
          })
          await user.save()
          changeUser.push(user)
        }
      } catch (rateError) {
        console.error(`❌ Error processing rate for user ${rate.userId}:`, rateError)
        // Continue with next rate instead of failing entire request
        continue
      }
    }

    res.send(await serializeUsers(changeUser))
  } catch (error) {
    console.error('❌ Error in POST /api/payrate/multiple:', error)
    return res.status(500).json({
      success: false,
      error: 'internal_server_error',
      message: error instanceof Error ? error.message : 'An unexpected error occurred'
    }).end()
  }
})

route.post('/multiple/copy', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)
  const users = req.body.users as string[]
  const sourceRateId = req.body.rateId as string
  const sourceLottoId = req.body.source as string
  const targetLottoIds = req.body.targets as string[]

  const changeUser: IUserDoc[] = []

  for (const userId of users) {
    const user = await User.findById(userId)
    if (!user) continue

    if (user.parent && parentUser._id.toString() !== user.parent?.toString()) continue

    const payRate = user.payRates.find((r) => r.rateId.toString() === sourceRateId)
    if (payRate) {
      const sourceLottoRate = payRate.lottos.find((r) => r.lottoId.toString() === sourceLottoId)

      if (!sourceLottoRate) {
        const lottoRate = {
          lottoId: Types.ObjectId.createFromHexString(sourceLottoId),
          enabled: true,
          rate: RateNameObject(0),
          commission: RateNameObject(0),
        }

        payRate.lottos.push(lottoRate)

        for (const targetLottoId of targetLottoIds) {
          const target = payRate.lottos.find((r) => r.lottoId.toString() === targetLottoId)
          if (!target) {
            payRate.lottos.push({ ...lottoRate, lottoId: Types.ObjectId.createFromHexString(targetLottoId) })
          } else {
            target.rate = lottoRate.rate
            target.commission = lottoRate.commission
          }
        }
      } else {
        for (const targetLottoId of targetLottoIds) {
          const target = payRate.lottos.find((r) => r.lottoId.toString() === targetLottoId)
          if (!target) {
            payRate.lottos.push({ ...sourceLottoRate, lottoId: Types.ObjectId.createFromHexString(targetLottoId) })
          } else {
            target.rate = sourceLottoRate.rate
            target.commission = sourceLottoRate.commission
          }
        }
      }

      await user.save()
      changeUser.push(user)
    } else {
      const defaultRate = await PayRate.findById(sourceRateId)
      if (!defaultRate) {
        // await user.copyParentPayRates()
        continue
      }

      const sourceLottoRate = defaultRate.lottos.find((r) => r.lottoId.toString() === sourceRateId)
      if (!sourceLottoRate) continue

      for (const targetLottoId of targetLottoIds) {
        const target = defaultRate.lottos.find((r) => r.lottoId.toString() === targetLottoId)
        if (!target) {
          defaultRate.lottos.push({ ...sourceLottoRate, lottoId: Types.ObjectId.createFromHexString(targetLottoId) })
        } else {
          target.rate = sourceLottoRate.rate
          target.commission = sourceLottoRate.commission
        }
      }

      user.payRates.push(defaultRate)
      await user.save()
      changeUser.push(user)
    }

    await user.save()
    changeUser.push(user)
  }

  res.send(await serializeUsers(changeUser))
})

route.post('/enable/multiple', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)

  const lottos = req.body.lottos as string[]
  const rates = req.body.rates as string[]
  const users = req.body.users as string[]
  const enabled = req.body.enable as boolean

  const changeUser: IUserDoc[] = []

  for (const userId of users) {
    const user = await User.findById(userId)
    if (!user) continue

    if (user.parent && parentUser._id.toString() !== user.parent?.toString()) continue

    await user.updatePayRateEnable(enabled, rates, lottos, true)
    changeUser.push(user)
  }

  res.send(await serializeUsers(changeUser))
})

export default route
