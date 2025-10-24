import { Router } from 'express'
import * as crypto from 'crypto'
import authMiddleware from '../../middleware/auth'
import { getUser, IUserDoc } from '../../models/user'
import ApiKey, { ApiKeyStatus, serializeApiKeys } from '../../models/apiKey'
import { subDays } from 'date-fns'

const route = Router()

route.get('/', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  const date = subDays(new Date(), 30)
  const keys = await ApiKey.find({
    owner: user._id,
    $or: [
      { revokedAt: { $gt: date } },
      { revokedAt: null }
    ],
  })

  res.json(await serializeApiKeys(keys))
})

route.post('/', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc

  const key = crypto.randomBytes(24).toString('hex')
  const secret = crypto.randomBytes(40).toString('hex')

  await ApiKey.create({
    owner: user._id,
    key,
    secret,
    status: ApiKeyStatus.NORMAL,
    createdBy: currentUser._id,
  })

  const keys = await ApiKey.find({ owner: user._id })
  res.json(await serializeApiKeys(keys))
})

route.post('/:id/revoke', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc

  const key = await ApiKey.findOne({ _id: req.params.id, owner: user._id })
  if (!key) return res.status(404).json({ error: 'API key not found' })

  key.status = ApiKeyStatus.REVOKED
  key.revokedAt = new Date()
  key.revokedBy = currentUser._id
  await key.save()

  const keys = await ApiKey.find({ owner: user._id })
  res.json(await serializeApiKeys(keys))
})

export default route
