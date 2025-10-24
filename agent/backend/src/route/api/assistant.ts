import { Router } from 'express'
import authMiddleware from '../../middleware/auth'
import User, { type IAssistantDoc, isAssistant, serializeAssistant, serializeAssistants, UserType } from '../../models/user'
import { passwordHash } from '../../utils'

const route = Router()

route.get('/list', authMiddleware, async (req, res) => {
  const assistants = await User.find({
    parent: req.session.user?.id,
    type: UserType.ASSIT,
  }) as IAssistantDoc[]

  return res.json(await serializeAssistants(assistants)).end()
})

route.post('/create', authMiddleware, async (req, res) => {
  const assistants = await User.find({
    parent: req.session.user?.id,
    type: UserType.ASSIT,
  }) as IAssistantDoc[]

  const lastNumber = assistants.length
  const newUsername = req.session.user?.username + '_' + (lastNumber + 1)
  const defaultPermission = { view: false, edit: false }

  const newAssistant = await User.create({
    parent: req.session.user?.id,
    username: newUsername,
    password: await passwordHash(''),
    name: newUsername,
    assistantPermission: {
      bet: defaultPermission,
      user: defaultPermission,
      winlose: defaultPermission,
      finance: defaultPermission,
    },
    type: UserType.ASSIT,
  })

  return res.json({ status: true, data: await serializeAssistant(newAssistant as IAssistantDoc) }).end()
})

route.post('/:id/name', authMiddleware, async (req, res) => {
  const assistId = req.params.id as string

  const assistant = await User.findById(assistId)
  if (!assistant || !isAssistant(assistant)) return res.status(404).json({ error: 'assistant_not_found' }).end()

  assistant.name = req.body.name
  await assistant.save()

  return res.json({ status: true, data: await serializeAssistant(assistant) }).end()
})

route.post('/:id/password', authMiddleware, async (req, res) => {
  const assistId = req.params.id as string

  const assistant = await User.findById(assistId)
  if (!assistant || !isAssistant(assistant)) return res.status(404).json({ error: 'assistant_not_found' }).end()

  assistant.password = await passwordHash(req.body.password)
  await assistant.save()

  return res.json({ status: true }).end()
})

route.post('/:id/permission', authMiddleware, async (req, res) => {
  const assistId = req.params.id as string

  const assistant = await User.findById(assistId)
  if (!assistant || !isAssistant(assistant)) return res.status(404).json({ error: 'assistant_not_found' }).end()

  const { bet, user, winlose, finance } = req.body

  assistant.assistantPermission.bet.view = bet?.view || false
  assistant.assistantPermission.bet.edit = bet?.edit || false
  assistant.assistantPermission.user.view = user?.view || false
  assistant.assistantPermission.user.edit = user?.edit || false
  assistant.assistantPermission.winlose.view = winlose?.view || false
  assistant.assistantPermission.winlose.edit = winlose?.edit || false
  assistant.assistantPermission.finance.view = finance?.view || false
  assistant.assistantPermission.finance.edit = finance?.edit || false
  await assistant.save()

  return res.json({ status: true, data: await serializeAssistant(assistant) }).end()
})

route.post('/:id/status', authMiddleware, async (req, res) => {
  const assistId = req.params.id as string

  const assistant = await User.findById(assistId)
  if (!assistant || !isAssistant(assistant)) return res.status(404).json({ error: 'assistant_not_found' }).end()

  assistant.status = req.body.status
  await assistant.save()

  return res.json({ status: true, data: await serializeAssistant(assistant) }).end()
})

export default route
