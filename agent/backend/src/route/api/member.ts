import { Router } from 'express'
import authMiddleware from '../../middleware/auth'
import User, { isUserStatus, getUser, serializeUser, serializeUsers, UserType, type IUserDoc } from '../../models/user'
import { passwordHash } from '../../utils'
import UserCreditHistory, { UserCreditHistoryNote, serializeUserCreditHistory } from '../../models/userCreditHistory'
import { RoleType } from '../../models/role'
import { type IUserPayRateLotto } from '../../models/userPayRate'

const route = Router()

route.get('/sub', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  console.log('📥 [Member API] GET /api/member/sub - Current user:', user.username, user._id)
  
  const agents = await User.find({
    parent: user._id,
    type: UserType.MEMBER,
  })

  console.log('📥 [Member API] Found', agents.length, 'members from query')
  
  // Log raw data before serialization
  agents.forEach((agent, index) => {
    console.log(`📊 [Member API] Raw member ${index + 1}:`, {
      id: agent._id,
      username: agent.username,
      type: agent.type,
      payRatesCount: agent.payRates?.length || 0,
      payRates: agent.payRates ? JSON.stringify(agent.payRates).substring(0, 200) : 'null/undefined'
    })
  })
  
  // Serialize with payRates (noRate = false)
  const serialized = await serializeUsers(agents, false)
  
  console.log('✅ [Member API] Serialized', serialized.length, 'members')
  serialized.forEach((member, index) => {
    console.log(`📊 [Member API] Serialized member ${index + 1} (${member.username}):`, {
      id: member.id,
      username: member.username,
      type: member.type,
      payRatesCount: member.payRates?.length || 0,
      payRates: member.payRates ? JSON.stringify(member.payRates).substring(0, 200) : 'empty'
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
  } = req.body

  const newUsername = user.username + username

  const isExist = await User.findOne({ username: newUsername }).exec()
  if (isExist) return res.status(400).json({ error: 'agent_already_exist' }).end()

  const newUser = await User.create({
    parent: user._id,
    username: newUsername,
    password: await passwordHash(password),
    role,
    type: UserType.MEMBER,
    name,
    phoneNumber: phone_number,
    remainCredit: 0,
    totalCredit: credit_limit,
    createdBy: currentUser._id,
  })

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

  const member = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.MEMBER,
  })

  if (!member) return res.status(400).json({ error: 'member_not_found' }).end()

  const {
    role,
    username,
    password,
    name,
    phone_number,
    credit_limit,
  } = req.body

  member.username = user.username + username
  if (password) {
    member.password = await passwordHash(password)
  }
  member.role = role
  member.name = name
  member.phoneNumber = phone_number
  member.totalCredit = credit_limit
  member.updatedAt = new Date()
  member.updatedBy = currentUser._id

  await member.save()
  await member.updateShareRates()

  return res.json(await serializeUser(member)).end()
})

route.post('/:id/status', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const id = req.params.id

  const { status } = req.body

  const member = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.MEMBER,
  })

  if (!member) return res.status(400).json({ error: 'member_not_found' }).end()

  if (!isUserStatus(status))
    return res.status(400).json({ error: 'status_invalid' }).end()

  member.updatedAt = new Date()
  member.updatedBy = currentUser._id
  await member.save()

  return res.json(await serializeUser(member)).end()
})

route.post('/:id/save-password', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const id = req.params.id

  const { password } = req.body

  const member = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.MEMBER,
  })

  if (!member) return res.status(400).json({ error: 'member_not_found' }).end()

  member.password = await passwordHash(password)
  member.updatedAt = new Date()
  member.updatedBy = currentUser._id
  await member.save()

  return res.json(await serializeUser(member)).end()
})


type ChangedUserPayRateLotto = Pick<IUserPayRateLotto, 'enabled' | 'rate' | 'commission'> & { id: string, lottoId: string }
type ChangedUserPayRate = {
  id: string
  enabled: boolean
  lottos: ChangedUserPayRateLotto[]
}
route.post('/:id/payrate', authMiddleware, async (req, res) => {
  try {
    const user = await getUser(req.session.user as IUserDoc)
    const currentUser = req.session.user as IUserDoc
    const id = req.params.id

    const changedPayRates = req.body as ChangedUserPayRate[]

    // Validate request body
    if (!Array.isArray(changedPayRates)) {
      return res.status(400).json({ 
        success: false,
        error: 'invalid_request_body',
        message: 'Request body must be an array'
      }).end()
    }

    const member = await User.findOne({
      _id: id,
      parent: user._id,
      type: UserType.MEMBER,
    })

    if (!member) {
      return res.status(400).json({ 
        success: false,
        error: 'member_not_found' 
      }).end()
    }

    member.updatedAt = new Date()
    member.updatedBy = currentUser._id
    await member.save()

    // Update payRates with error handling
    for (const payRate of changedPayRates) {
      // Validate payRate.id
      if (!payRate.id || !payRate.lottos || !Array.isArray(payRate.lottos)) {
        console.warn('⚠️ Invalid payRate structure:', payRate)
        continue
      }

      for (const lotto of payRate.lottos) {
        // Validate lotto data
        if (!lotto.lottoId) {
          console.warn('⚠️ Invalid lotto structure:', lotto)
          continue
        }

        try {
          const updateResult = await User.updateOne(
            {
              _id: member._id,
              'payRates._id': payRate.id,
            },
            {
              $set: {
                'payRates.$[r].lottos.$[x].enabled': lotto.enabled !== undefined ? lotto.enabled : true,
                'payRates.$[r].lottos.$[x].rate': lotto.rate || {},
                'payRates.$[r].lottos.$[x].commission': lotto.commission || {},
              },
            },
            {
              arrayFilters: [
                { 'r._id': payRate.id },
                { 'x.lottoId': lotto.lottoId },
              ]
            }
          )

          // If no document matched, the payRate or lotto might not exist
          if (updateResult.matchedCount === 0) {
            console.warn(`⚠️ No matching payRate found: payRate.id=${payRate.id}, lotto.lottoId=${lotto.lottoId}`)
          }
        } catch (updateError) {
          console.error(`❌ Error updating payRate ${payRate.id} lotto ${lotto.lottoId}:`, updateError)
          // Continue with next lotto instead of failing entire request
          continue
        }
      }
    }

    const newMemberData = await User.findOne({
      _id: id,
      parent: user._id,
      type: UserType.MEMBER,
    })

    return res.json({ 
      success: true, 
      data: await serializeUser(newMemberData ?? member) 
    }).end()
  } catch (error) {
    console.error('❌ Error in POST /api/member/:id/payrate:', error)
    return res.status(500).json({
      success: false,
      error: 'internal_server_error',
      message: error instanceof Error ? error.message : 'An unexpected error occurred'
    }).end()
  }
})

route.post('/:id/copy-payrate', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const id = req.params.id

  const sourceLottoId = req.body.source as string
  const targetLottoIds = req.body.targets as string[]

  const member = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.MEMBER,
  })

  if (!member) return res.status(400).json({ error: 'member_not_found' }).end()

  member.updatedAt = new Date()
  member.updatedBy = currentUser._id
  await member.save()

  for (const payRate of member.payRates) {
    const sourceLotto = payRate.lottos.find(l => l.lottoId.toString() === sourceLottoId)
    if (!sourceLotto) continue

    await User.updateMany({
      _id: member._id,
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

  const newMemberData = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.MEMBER,
  })

  return res.json({ success: true, data: await serializeUser(newMemberData ?? member) }).end()
})

route.post('/:id/sharerate', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const id = req.params.id

  const shareRates = req.body

  const member = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.MEMBER,
  })

  if (!member) return res.status(400).json({ error: 'member_not_found' }).end()

  for (const rate of shareRates) {
    const currentRate = member.shareRates.find(r => r.lottoId.toString() === rate.lottoId.toString())

    if (!currentRate) continue
    if (rate.keep_rate !== currentRate.keep_rate) {
      try {
        await member.updateShareRate(currentRate.lottoId, Number(rate.keep_rate))
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
      } catch (e) { /* empty */ }
    }
  }

  member.updatedAt = new Date()
  member.updatedBy = currentUser._id
  await member.save()

  return res.json({ success: true, data: await serializeUser(member) }).end()
})


route.post('/:id/minmaxrate', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const id = req.params.id

  const minMaxRates = req.body

  const member = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.MEMBER,
  })

  if (!member) return res.status(400).json({ error: 'member_not_found' }).end()


  // TODO: Validate minmax body
  // if (!Object.values(UserStatus).includes(status as UserStatus))
  //   return res.status(400).json({ error: 'status_invalid' }).end()

  for (const rate of minMaxRates) {
    const rateDoc = member.minMaxRates?.id(rate.id)

    if (!rateDoc) {
      member.minMaxRates?.create({
        parentRate: rate.id,
        lottoId: rate.lottoId,
        enabled: rate.enabled,
        min: rate.min,
        max: rate.max,
      })
    } else {
      await User.updateOne({
        _id: member._id,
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

  member.updatedAt = new Date()
  member.updatedBy = currentUser._id
  await member.save()

  return res.json({ success: true }).end()
})

route.post('/:id/credit', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const id = req.params.id

  const { amount } = req.body

  if (Number.isNaN(Number(amount))) return res.status(400).json({ error: 'amount_invalid' }).end()

  const member = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.MEMBER,
  })

  if (!member) return res.status(400).json({ error: 'member_not_found' }).end()

  // const currentRole = await user.getRole()
  // const isAdmin = currentRole?.type === RoleType.ADMIN

  const oldCredit = member.totalCredit
  const newCredit = amount
  const changed = amount - oldCredit

  // if (!isAdmin && user.remainCredit - amount < 0) return res.status(400).json({ error: 'credit_insufficient' }).end()

  member.totalCredit = newCredit
  await member.save()

  await UserCreditHistory.create({
    actor: currentUser._id,
    actorUsername: currentUser.username,
    target: member._id,
    targetUsername: member.username,
    old_credit: oldCredit,
    new_credit: newCredit,
    change_credit: changed,
    note: UserCreditHistoryNote.TOTAL_CREDIT_CHANGE,
    timestamp: new Date(),
  })

  res.json({
    success: true,
    data: {
      target: await serializeUser(member),
      source: await serializeUser(currentUser),
    }
  }).end()
})

route.post('/:id/deposit', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const id = req.params.id

  const { amount } = req.body

  if (Number.isNaN(Number(amount))) return res.status(400).json({ error: 'amount_invalid' }).end()

  const member = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.MEMBER,
  })

  if (!member) return res.status(400).json({ error: 'member_not_found' }).end()

  const currentRole = await user.getRole()
  const isAdmin = currentRole?.type === RoleType.ADMIN

  const oldCredit = member.remainCredit
  const newCredit = oldCredit + amount
  const changed = amount

  if (!isAdmin && user.remainCredit - amount < 0) return res.status(400).json({ error: 'credit_insufficient' }).end()

  // member.totalCredit = newCredit
  member.remainCredit += changed
  await member.save()

  user.usedCredit += changed
  user.remainCredit -= changed
  await user.save()

  await UserCreditHistory.create({
    actor: currentUser._id,
    actorUsername: currentUser.username,
    target: member._id,
    targetUsername: member.username,
    old_credit: oldCredit,
    new_credit: newCredit,
    change_credit: changed,
    note: UserCreditHistoryNote.DEPOSIT,
    timestamp: new Date(),
  })

  res.json({
    success: true,
    data: {
      target: await serializeUser(member),
      source: await serializeUser(currentUser),
    }
  }).end()
})

route.post('/:id/withdraw', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const id = req.params.id

  const { amount } = req.body

  if (Number.isNaN(Number(amount))) return res.status(400).json({ error: 'amount_invalid' }).end()

  const member = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.MEMBER,
  })

  if (!member) return res.status(400).json({ error: 'member_not_found' }).end()

  const currentRole = await user.getRole()
  const isAdmin = currentRole?.type === RoleType.ADMIN

  const oldCredit = member.remainCredit
  const newCredit = oldCredit - amount
  const changed = -amount

  if (!isAdmin && user.remainCredit - amount < 0) return res.status(400).json({ error: 'credit_insufficient' }).end()

  // member.totalCredit = newCredit
  member.remainCredit += changed
  await member.save()

  user.usedCredit += changed
  user.remainCredit -= changed
  await user.save()

  await UserCreditHistory.create({
    actor: currentUser._id,
    actorUsername: currentUser.username,
    target: member._id,
    targetUsername: member.username,
    old_credit: oldCredit,
    new_credit: newCredit,
    change_credit: changed,
    note: UserCreditHistoryNote.WITHDRAW,
    timestamp: new Date(),
  })

  res.json({
    success: true,
    data: {
      target: await serializeUser(member),
      source: await serializeUser(currentUser),
    }
  }).end()
})

route.post('/:id/adjustment', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc
  const id = req.params.id

  const member = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.MEMBER,
  })

  if (!member) return res.status(400).json({ error: 'member_not_found' }).end()

  const oldCredit = member.remainCredit
  const newCredit = member.totalCredit
  const changed = newCredit - oldCredit

  member.totalCredit = newCredit
  member.remainCredit = member.totalCredit
  await member.save()

  user.usedCredit += changed
  user.remainCredit -= changed
  await user.save()

  await UserCreditHistory.create({
    actor: currentUser._id,
    actorUsername: currentUser.username,
    target: member._id,
    targetUsername: member.username,
    old_credit: oldCredit,
    new_credit: newCredit,
    change_credit: changed,
    note: UserCreditHistoryNote.ADJUSTMENT,
    timestamp: new Date(),
  })

  res.json({
    success: true,
    data: {
      target: await serializeUser(member),
      source: await serializeUser(currentUser),
    }
  }).end()
})

route.get('/:id/credit/history', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const id = req.params.id

  const member = await User.findOne({
    _id: id,
    parent: user._id,
    type: UserType.MEMBER,
  })

  if (!member) return res.status(400).json({ error: 'member_not_found' }).end()

  const histories = await UserCreditHistory.find({
    target: member._id,
  }).sort({
    timestamp: -1,
  })

  res.json(await Promise.all(histories.map(serializeUserCreditHistory))).end()
})

export default route
