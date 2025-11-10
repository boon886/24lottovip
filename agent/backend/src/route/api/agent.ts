import { Router } from 'express'
import authMiddleware from '../../middleware/auth'
import Role, { RoleType, serializeRole } from '../../models/role'
import User, { getUser, isUserStatus, serializeUser, serializeUsers, UserType, type IUserDoc } from '../../models/user'
import { passwordHash } from '../../utils'
import UserCreditHistory, { serializeUserCreditHistory, UserCreditHistoryNote } from '../../models/userCreditHistory'
import { type IUserPayRateLotto } from '../../models/userPayRate'

const route = Router()

route.get('/sub-level', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  let roleLevel = 0

  const role = await Role.findById(user?.role)
  if (role) roleLevel = role.level

  const roles = await Role.find({
    level: {
      $gt: roleLevel,
    }
  }).exec()

  res.json(roles.map(serializeRole)).end()
})

route.get('/sub', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  console.log('📥 [Agent API] GET /api/agent/sub - Current user:', user.username, user._id)

  const agents = await User.find({
    parent: user._id,
    type: UserType.AGENT,
  })

  console.log('📥 [Agent API] Found', agents.length, 'agents from query')
  
  // Log raw data before serialization
  agents.forEach((agent, index) => {
    console.log(`📊 [Agent API] Raw agent ${index + 1}:`, {
      id: agent._id,
      username: agent.username,
      type: agent.type,
      payRatesCount: agent.payRates?.length || 0,
      payRates: agent.payRates ? JSON.stringify(agent.payRates).substring(0, 200) : 'null/undefined'
    })
  })

  // await Promise.all(agents.map(agent => agent.updateShareRates()))

  // Serialize with payRates (noRate = false)
  const serialized = await serializeUsers(agents, false)
  
  console.log('✅ [Agent API] Serialized', serialized.length, 'agents')
  serialized.forEach((agent, index) => {
    console.log(`📊 [Agent API] Serialized agent ${index + 1} (${agent.username}):`, {
      id: agent.id,
      username: agent.username,
      type: agent.type,
      payRatesCount: agent.payRates?.length || 0,
      payRates: agent.payRates ? JSON.stringify(agent.payRates).substring(0, 200) : 'empty'
    })
  })

  res.json(serialized).end()
})

route.post('/create', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc

  const {
    role,
    username,
    password,
    name,
    phone_number,
    credit_limit,
    transfer_method,
    amount_per_day,
  } = req.body

  let prefix = ''
  const currentRole = await user.getRole()
  if (currentRole?.type !== RoleType.ADMIN) prefix = user.username
  const newUsername = prefix + username

  const isExist = await User.findOne({ username: newUsername }).exec()
  if (isExist) return res.status(400).json({ error: 'agent_already_exist' }).end()

  let { days_of_week } = req.body

  if (!Array.isArray(days_of_week)) {
    days_of_week = []
  }

  const mon = days_of_week.includes('mon')
  const tue = days_of_week.includes('tue')
  const wed = days_of_week.includes('wed')
  const thu = days_of_week.includes('thu')
  const fri = days_of_week.includes('fri')
  const sat = days_of_week.includes('sat')
  const sun = days_of_week.includes('sun')

  const newUser = await User.create({
    parent: user._id,
    username: newUsername,
    password: await passwordHash(password),
    role,
    type: UserType.AGENT,
    name,
    phoneNumber: phone_number,
    remainCredit: credit_limit,
    totalCredit: credit_limit,
    txConfig: {
      rule: transfer_method,
      amountPerDay: amount_per_day,
      mon,
      tue,
      wed,
      thu,
      fri,
      sat,
      sun,
    },
    createdBy: currentUser._id,
  })

  await UserCreditHistory.create({
    actor: currentUser._id,
    actorUsername: currentUser.username,
    target: newUser._id,
    targetUsername: newUser.username,
    old_credit: 0,
    new_credit: credit_limit,
    change_credit: credit_limit,
    note: UserCreditHistoryNote.DEPOSIT,
  })

  user.usedCredit += credit_limit
  user.remainCredit -= credit_limit
  await user.save()

  await newUser.copyParentPayRates()
  await newUser.updateShareRates()

  return res.json({
    success: true,
    id: newUser.id,
    data: await serializeUser(newUser),
  }).end()
})

route.post('/:id/save', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const id = req.params.id

  const agent = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.AGENT,
  })

  if (!agent) return res.status(400).json({ error: 'agent_not_found' }).end()

  const {
    role,
    username,
    password,
    name,
    phone_number,
    credit_limit,
    transfer_method,
    amount_per_day,
  } = req.body

  let { days_of_week } = req.body

  if (!Array.isArray(days_of_week)) {
    days_of_week = []
  }

  const mon = days_of_week.includes('mon')
  const tue = days_of_week.includes('tue')
  const wed = days_of_week.includes('wed')
  const thu = days_of_week.includes('thu')
  const fri = days_of_week.includes('fri')
  const sat = days_of_week.includes('sat')
  const sun = days_of_week.includes('sun')

  let prefix = ''
  const currentRole = await user.getRole()
  if (currentRole?.type !== RoleType.ADMIN) prefix = user.username
  const newUsername = prefix + username

  agent.username = newUsername
  if (password) {
    agent.password = await passwordHash(password)
  }
  agent.role = role
  agent.name = name
  agent.phoneNumber = phone_number
  agent.totalCredit = credit_limit
  agent.txConfig = {
    rule: transfer_method,
    amountPerDay: amount_per_day,
    mon,
    tue,
    wed,
    thu,
    fri,
    sat,
    sun,
  }
  agent.updatedAt = new Date()
  agent.updatedBy = currentUser._id

  await agent.save()
  await agent.updateShareRates()

  return res.json(await serializeUser(agent)).end()
})

route.post('/:id/status', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const id = req.params.id

  const { status } = req.body

  const agent = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.AGENT,
  })

  if (!agent) return res.status(400).json({ error: 'agent_not_found' }).end()

  if (!isUserStatus(status))
    return res.status(400).json({ error: 'status_invalid' }).end()

  agent.status = status
  agent.updatedAt = new Date()
  agent.updatedBy = currentUser._id
  await agent.save()

  return res.json(await serializeUser(agent)).end()
})

route.post('/:id/save-password', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const id = req.params.id

  const { password } = req.body

  const agent = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.AGENT,
  })

  if (!agent) return res.status(400).json({ error: 'agent_not_found' }).end()

  agent.password = await passwordHash(password)
  agent.updatedAt = new Date()
  agent.updatedBy = currentUser._id
  await agent.save()

  return res.json(await serializeUser(agent)).end()
})

type ChangedUserPayRateLotto = Pick<IUserPayRateLotto, 'enabled' | 'rate' | 'commission'> & { id: string, lottoId: string }
type ChangedUserPayRate = {
  id: string
  enabled: boolean
  lottos: ChangedUserPayRateLotto[]
}

route.post('/:id/payrate', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const id = req.params.id

  const changedPayRates = req.body as ChangedUserPayRate[]

  const agent = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.AGENT,
  })

  if (!agent) return res.status(400).json({ error: 'agent_not_found' }).end()

  // TODO: Validate payrate body
  // if (!Object.values(UserStatus).includes(status as UserStatus))
  //   return res.status(400).json({ error: 'status_invalid' }).end()

  agent.updatedAt = new Date()
  agent.updatedBy = currentUser._id
  await agent.save()

  for (const payRate of changedPayRates) {
    for (const lotto of payRate.lottos) {
      await User.updateOne({
        _id: agent._id,
      }, {
        $set: {
          'payRates.$[r].lottos.$[x].enabled': lotto.enabled,
          'payRates.$[r].lottos.$[x].rate': lotto.rate,
          'payRates.$[r].lottos.$[x].commission': lotto.commission,
        },
      }, {
        arrayFilters: [
          { 'r._id': payRate.id },
          { 'x.lottoId': lotto.lottoId },
        ]
      })
    }
  }

  const newAgentData = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.AGENT,
  })

  return res.json({ success: true, data: await serializeUser(newAgentData ?? agent) }).end()
})

route.post('/:id/copy-payrate', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const id = req.params.id

  const sourceLottoId = req.body.source as string
  const targetLottoIds = req.body.targets as string[]

  const agent = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.AGENT,
  })

  if (!agent) return res.status(400).json({ error: 'agent_not_found' }).end()

  agent.updatedAt = new Date()
  agent.updatedBy = currentUser._id
  await agent.save()

  for (const payRate of agent.payRates) {
    const sourceLotto = payRate.lottos.find(l => l.lottoId.toString() === sourceLottoId)
    if (!sourceLotto) continue

    await User.updateMany({
      _id: agent._id,
    }, {
      $set: {
        'payRates.$[r].lottos.$[x].enabled': sourceLotto.enabled,
        'payRates.$[r].lottos.$[x].rate': sourceLotto.rate,
        'payRates.$[r].lottos.$[x].commission': sourceLotto.commission,
      },
    }, {
      arrayFilters: [
        { 'r._id': payRate.id },
        { 'x.lottoId': { $in: targetLottoIds } },
      ]
    })
  }

  const newAgentData = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.AGENT,
  })

  return res.json({ success: true, data: await serializeUser(newAgentData ?? agent) }).end()
})

route.post('/:id/sharerate', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const id = req.params.id

  const shareRates = req.body

  const agent = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.AGENT,
  })

  if (!agent) return res.status(400).json({ error: 'agent_not_found' }).end()

  for (const rate of shareRates) {
    const currentRate = agent.shareRates.find(r => r.lottoId.toString() === rate.lottoId.toString())

    if (!currentRate) continue
    if (rate.receive_rate !== currentRate.receive_rate) {
      try {
        await agent.updateShareRate(currentRate.lottoId, Number(rate.receive_rate))
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (e) { /* empty */ }
    }
  }

  agent.updatedAt = new Date()
  agent.updatedBy = currentUser._id
  await agent.save()

  return res.json({ success: true, data: await serializeUser(agent) }).end()
})

route.post('/:id/minmaxrate', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const id = req.params.id

  const minMaxRates = req.body

  const agent = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.AGENT,
  })

  if (!agent) return res.status(400).json({ error: 'agent_not_found' }).end()

  // TODO: Validate minmax body
  // if (!Object.values(UserStatus).includes(status as UserStatus))
  //   return res.status(400).json({ error: 'status_invalid' }).end()

  for (const rate of minMaxRates) {
    const rateDoc = agent.minMaxRates?.id(rate.id)

    if (!rateDoc) {
      agent.minMaxRates.push({
        lottoId: rate.lottoId,
        enabled: rate.enabled,
        min: rate.min,
        max: rate.max,
      })
    } else {
      await User.updateOne({
        _id: agent._id,
        'minMaxRates.lottoId': rate.lottoId,
      }, {
        $set: {
          'minMaxRates.$.enabled': rate.enabled,
          'minMaxRates.$.min': rate.min,
          'minMaxRates.$.max': rate.max,
        },
      })
    }
  }

  agent.updatedAt = new Date()
  agent.updatedBy = currentUser._id
  await agent.save()

  return res.json({ success: true, data: await serializeUser(agent) }).end()
})

route.post('/:id/credit', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const id = req.params.id

  const { amount } = req.body

  if (Number.isNaN(Number(amount))) return res.status(400).json({ error: 'amount_invalid' }).end()

  const agent = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.AGENT,
  })

  if (!agent) return res.status(400).json({ error: 'agent_not_found' }).end()

  const currentRole = await user.getRole()
  const isAdmin = currentRole?.type === RoleType.ADMIN

  const oldCredit = agent.totalCredit
  const newCredit = amount
  const changed = newCredit - oldCredit

  if (!isAdmin && user.remainCredit - changed < 0) return res.status(400).json({ error: 'credit_insufficient' }).end()

  user.usedCredit += changed
  user.remainCredit -= changed
  await user.save()

  agent.totalCredit += changed
  agent.remainCredit += changed
  await agent.save()

  await UserCreditHistory.create({
    actor: currentUser._id,
    actorUsername: currentUser.username,
    target: agent._id,
    targetUsername: agent.username,
    old_credit: oldCredit,
    new_credit: newCredit,
    change_credit: changed,
    timestamp: new Date(),
  })

  res.json({
    success: true,
    data: {
      target: await serializeUser(agent),
      source: await serializeUser(currentUser),
    }
  }).end()
})

route.get('/:id/credit/history', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const id = req.params.id

  const agent = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.AGENT,
  })

  if (!agent) return res.status(400).json({ error: 'agent_not_found' }).end()

  const histories = await UserCreditHistory.find({
    target: agent._id,
  }).sort({
    timestamp: -1,
  })

  res.json(await Promise.all(histories.map(serializeUserCreditHistory))).end()
})

export default route
