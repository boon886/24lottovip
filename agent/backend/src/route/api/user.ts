import { Router } from 'express'
import User, { getUser, isUserType, type IUserDoc, serializeUser } from '../../models/user'
import consola from 'consola'
import { isProd } from '../../utils'
import authMiddleware from '../../middleware/auth'
import { passwordHash, passwordVerify } from '../../utils'
import type { NameObject } from '../../utils/name'
import type { IRateName } from '../../models/payRate'

const route = Router()

route.get('/fetch', authMiddleware, async (req, res) => {
  const user = await User.findById(req.session.user?._id)

  if (!user) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any, @typescript-eslint/no-unused-vars
    return req.session.destroy((err: any) => {
      res.status(403).json({
        error: {
          message: 'session_timeout',
          action: 'logout',
        }
      }).end()
    })
  }

  req.session.user = user

  return res.json(await serializeUser(user as IUserDoc))
})

route.post('/login', async (req, res) => {
  const { captcha, username, password } = req.body

  consola.info('Consume captcha:', captcha, ' -> ', req.session.captcha, ' sessionId=', (req as any).sessionID)

  if (req.session.captcha !== captcha)
    return res.status(400).json({
      error: {
        message: 'captcha',
      },
    }).end()

  const user = await User.findOne({
    username,
  })

  if (!user)
    return res.status(400).json({
      error: {
        message: 'invalid',
      },
    }).end()

  const passwordMatch = await passwordVerify(password, user.password)
  if (!passwordMatch)
    return res.status(400).json({
      error: {
        message: 'invalid',
      },
    }).end()

  req.session.user = user

  return res.status(200).json({
    user: await serializeUser(req.session.user as IUserDoc)
  })
})

route.post('/logout', async (req, res) => {
  req.session.destroy(() => {
    res.json({ success: true }).end()
  })
})

route.post('/change-password', authMiddleware, async (req, res) => {
  const user = await User.findById({
    username: (req.session.user as IUserDoc).username,
  })

  if (!user) return res.status(400).end()

  const { oldPassword, newPassword, confirmPassword } = req.body
  if (!oldPassword || user.password !== oldPassword) return res.status(400).json({
    error: {
      message: 'old_password_invalid'
    }
  }).end()

  if (newPassword !== confirmPassword) return res.status(400).json({
    error: {
      message: 'confirm_password_mismatch'
    }
  }).end()

  user.password = await passwordHash(req.body.newPassword)
  await user.save()

  res.json({ success: true }).end()
})

type PayRateConfig = {
  rateId: string
  rateName: NameObject
  rates: Record<IRateName, {
    pay: number
    discount: number
    min: number
    max: number
  }>
}

route.post('/rates', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  const payRates = user.payRates

  const result = [] as PayRateConfig[]
  for (const payRate of payRates) {
    result.push({
      rateId: payRate._id,
      rateName: payRate.name,
      rates: payRate.lottos.reduce((all, lotto) => {
        const rate = lotto.rate
        const commission = lotto.commission

        return Object.keys(rate).reduce((p, c) => {
          p[c] = {
            pay: rate[c],
            discount: commission[c],
            min: 1,
            max: 10000,
          }
          return p
        }, {} as Record<IRateName, {
          pay: number
          discount: number
          min: number
          max: number
        }>)
      }, {} as Record<IRateName, {
        pay: number
        discount: number
        min: number
        max: number
      }>)
    })
  }

  res.json(result).end()
})

if (!isProd) {
  route.get('/dummy', async (req, res) => {
    const { username, password, type } = req.query

    let message = ''
    if (!username) message += 'Please add <b>username</b> query string<br>'
    if (!password) message += 'Please add <b>password</b> query string<br>'
    if (!type) message += 'Please add <b>type</b> query string (admin, agent, member)<br>'

    if (!isUserType(type?.toString() || '')) {
      message += '<b>type</b> can be only -> <b>admin, agent, member</b><br>'
    }

    const link = `/api/user/dummy?`
    const qs = `username=test&password=test&type=admin`
    if (!username || !password) return res.send(message + `Example: <a href="${link}${qs}">${link}<b>${qs}<b/></a>`).end()

    const checkExist = await User.findOne({
      username
    })

    if (checkExist) {
      message = `Username <b>${username}</b> already exist<br>`
      message += `Please try with other name.`
      return res.send(message).end()
    }

    const user = new User({
      username,
      password: await passwordHash(password as string),
    })

    await user.save()

    return res.send(`Create user <b>${user.username}</b> success`)
  })
}

export default route
