import { Router } from 'express'
import User, { getUser, IUserDoc, serializeUser, serializeUsers } from "../../models/user"
import authMiddleware from '../../middleware/auth';
import UserCreditHistory from '../../models/userCreditHistory';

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

route.post('/agent/adjust-full-credit', authMiddleware, async (req, res) => {
  const { agentIds } = req.body
  const parentUser = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc

  let totalChange = 0

  const agents: IUserDoc[] = []
  for (const agentId of agentIds) {
    const agentUser = await User.findOne({ _id: agentId, parent: parentUser._id })
    if (!agentUser) continue

    const changeCredit = agentUser.usedCredit
    if (changeCredit === 0) continue

    agentUser.usedCredit = 0
    agentUser.remainCredit += changeCredit
    await agentUser.save()
    agents.push(agentUser)
    totalChange += changeCredit

    await UserCreditHistory.create({
      actor: currentUser._id,
      actorUsername: currentUser.username,
      target: agentUser._id,
      targetUsername: agentUser.username,
      old_credit: agentUser.remainCredit - changeCredit,
      new_credit: agentUser.remainCredit,
      change_credit: changeCredit,
      note: 'adjust_full_credit',
      timestamp: new Date(),
    })
  }

  parentUser.remainCredit -= totalChange
  await parentUser.save()
  await UserCreditHistory.create({
    actor: currentUser._id,
    actorUsername: currentUser.username,
    target: parentUser._id,
    targetUsername: parentUser.username,
    old_credit: parentUser.remainCredit + totalChange,
    new_credit: parentUser.remainCredit,
    change_credit: -totalChange,
    note: 'adjust_full_credit_agents',
    timestamp: new Date(),
  })

  res.json({ success: true, data: await serializeUsers(agents) })
})

route.post('/member/adjust-full-credit', authMiddleware, async (req, res) => {
  const { memberIds } = req.body
  const parentUser = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc

  let totalChange = 0

  const members: IUserDoc[] = []
  for (const memberId of memberIds) {
    const memberUser = await User.findOne({ _id: memberId, parent: parentUser._id })
    if (!memberUser) continue

    const changeCredit = memberUser.usedCredit || memberUser.totalCredit - memberUser.remainCredit
    if (changeCredit === 0) continue

    memberUser.usedCredit = 0
    memberUser.remainCredit += changeCredit
    await memberUser.save()
    members.push(memberUser)
    totalChange += changeCredit

    await UserCreditHistory.create({
      actor: currentUser._id,
      actorUsername: currentUser.username,
      target: memberUser._id,
      targetUsername: memberUser.username,
      old_credit: memberUser.remainCredit - changeCredit,
      new_credit: memberUser.remainCredit,
      change_credit: changeCredit,
      note: 'adjust_full_credit',
      timestamp: new Date(),
    })
  }

  parentUser.remainCredit -= totalChange
  await parentUser.save()
  await UserCreditHistory.create({
    actor: currentUser._id,
    actorUsername: currentUser.username,
    target: parentUser._id,
    targetUsername: parentUser.username,
    old_credit: parentUser.remainCredit + totalChange,
    new_credit: parentUser.remainCredit,
    change_credit: -totalChange,
    note: 'adjust_full_credit_members',
    timestamp: new Date(),
  })

  res.json({ success: true, data: await serializeUsers(members) })
})

route.post('/member/deposit', authMiddleware, async (req, res) => {
  const { memberIds, amount } = req.body
  const parentUser = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc

  if (parentUser.remainCredit < amount * memberIds.length) {
    return res.status(400).json({ success: false, message: 'insufficient_credit' })
  }

  const members: IUserDoc[] = []
  for (const memberId of memberIds) {
    const memberUser = await User.findOne({ _id: memberId, parent: parentUser._id })
    if (!memberUser) continue

    memberUser.remainCredit += amount
    await memberUser.save()
    members.push(memberUser)

    await UserCreditHistory.create({
      actor: currentUser._id,
      actorUsername: currentUser.username,
      target: memberUser._id,
      targetUsername: memberUser.username,
      old_credit: memberUser.remainCredit - amount,
      new_credit: memberUser.remainCredit,
      change_credit: amount,
      note: 'deposit',
      timestamp: new Date(),
    })
  }

  parentUser.remainCredit -= amount * members.length
  await parentUser.save()
  await UserCreditHistory.create({
    actor: currentUser._id,
    actorUsername: currentUser.username,
    target: parentUser._id,
    targetUsername: parentUser.username,
    old_credit: parentUser.remainCredit + amount * members.length,
    new_credit: parentUser.remainCredit,
    change_credit: -amount * members.length,
    note: 'deposit_to_members',
    timestamp: new Date(),
  })

  res.json({ success: true, data: await serializeUsers(members) })
})

route.post('/member/withdraw', authMiddleware, async (req, res) => {
  const { memberIds, amount } = req.body
  const parentUser = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc

  let totalWithdraw = 0

  const members: IUserDoc[] = []
  for (const memberId of memberIds) {
    const memberUser = await User.findOne({ _id: memberId, parent: parentUser._id })
    if (!memberUser) continue

    const changeAmount = Math.min(amount, memberUser.remainCredit)

    memberUser.usedCredit = 0
    memberUser.remainCredit -= changeAmount
    await memberUser.save()
    members.push(memberUser)
    totalWithdraw += changeAmount

    await UserCreditHistory.create({
      actor: currentUser._id,
      actorUsername: currentUser.username,
      target: memberUser._id,
      targetUsername: memberUser.username,
      old_credit: memberUser.remainCredit + changeAmount,
      new_credit: memberUser.remainCredit,
      change_credit: changeAmount,
      note: 'withdraw',
      timestamp: new Date(),
    })
  }

  parentUser.remainCredit += totalWithdraw
  await parentUser.save()
  await UserCreditHistory.create({
    actor: currentUser._id,
    actorUsername: currentUser.username,
    target: parentUser._id,
    targetUsername: parentUser.username,
    old_credit: parentUser.remainCredit,
    new_credit: parentUser.remainCredit + totalWithdraw,
    change_credit: totalWithdraw,
    note: 'withdraw_from_members',
    timestamp: new Date(),
  })

  res.json({ success: true, data: await serializeUsers(members) })
})

export default route
