import { Router } from 'express'
import authMiddleware from '../../middleware/auth'
import User, { type IUserDoc, UserType, getUser, serializeUsers } from '../../models/user'
import LottoCategory, { Lotto, serializeLottoCategory } from '../../models/lotto'
import PayRate, { RateNameObject } from '../../models/payRate'

const route = Router()

async function getAllLottoCategories() {
  return await LottoCategory.find().populate('items').sort({ sortOrder: 1, 'items.sortOrder': 1 })
}

route.get('/category/list', authMiddleware, async (req, res) => {
  const lottoCategories = await getAllLottoCategories()
  res.json(await Promise.all(lottoCategories.map(serializeLottoCategory))).end()
})

route.post('/enable/multiple', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)

  const lottos = req.body.lottos as string[]
  const users = req.body.users as string[]
  const enabled = req.body.enable as boolean

  const changeUser: IUserDoc[] = []

  for (const userId of users) {
    const user = await User.findById(userId)
    if (!user) continue

    if (user.parent && parentUser._id.toString() !== user.parent?.toString()) continue

    await user.updateEnableLotto(enabled, lottos, true)
    changeUser.push(user)
  }

  res.send(await serializeUsers(changeUser))
})

route.post('/category', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc

  if (parentUser.type !== UserType.ADMIN)
    return res.status(403).json({ error: { message: 'permission_denied' } }).end()

  await LottoCategory.create({
    name: {
      th: req.body?.name?.th || '',
      en: req.body?.name?.en || '',
    },
    items: [],
    sortOrder: 0,
    enabled: true,
    createdBy: currentUser._id,
    createdAt: new Date(),
    updatedBy: null,
    updatedAt: null,
  })

  const lottoCategories = await getAllLottoCategories()
  res.json(await Promise.all(lottoCategories.map(serializeLottoCategory))).end()
})

route.put('/category/:id', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc

  if (parentUser.type !== UserType.ADMIN)
    return res.status(403).json({ error: { message: 'permission_denied' } }).end()

  const category = await LottoCategory.findById(req.params.id)

  if (!category)
    return res.status(404).json({ error: { message: 'not_found' } }).end()

  await category.updateOne({
    name: {
      th: req.body?.name?.th || '',
      en: req.body?.name?.en || '',
    },
    sortOrder: req.body?.sortOrder || 0,
    enabled: req.body?.enabled || true,
    updatedBy: currentUser._id,
    updatedAt: new Date(),
  })

  const lottoCategories = await getAllLottoCategories()
  res.json(await Promise.all(lottoCategories.map(serializeLottoCategory))).end()
})

route.delete('/category/:id', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const currentUser = req.session.user as IUserDoc

  if (parentUser.type !== UserType.ADMIN)
    return res.status(403).json({ error: { message: 'permission_denied' } }).end()

  const category = await LottoCategory.findById(req.params.id)

  if (!category)
    return res.status(404).json({ error: { message: 'not_found' } }).end()

  // TODO: implement soft delete
  // await category.updateOne({
  //   updatedBy: currentUser._id,
  //   updatedAt: new Date(),
  // })

  await category.deleteOne()

  const lottoCategories = await getAllLottoCategories()
  res.json(await Promise.all(lottoCategories.map(serializeLottoCategory))).end()
})

// Path: /api/lotto
route.post('/', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc

  if (parentUser.type !== UserType.ADMIN)
    return res.status(403).json({ error: { message: 'permission_denied' } }).end()

  const category = await LottoCategory.findById(req.body.category)

  if (!category)
    return res.status(404).json({ error: { message: 'category_not_found' } }).end()

  const enabled = req.body?.enabled || true

  const lotto = await Lotto.create({
    code: req.body?.code || '',
    name: {
      th: req.body?.name?.th || '',
      en: req.body?.name?.en || '',
    },
    openTime: req.body?.openTime || '',
    openInterval: req.body?.openInterval || '',
    closeTime: req.body?.closeTime || '',
    closeInterval: req.body?.closeInterval || '',
    sortOrder: req.body?.sortOrder || 0,
    enabled,
    createdAt: new Date(),
    createdBy: currentUser._id,
    updatedAt: null,
    updatedBy: null,
  })

  await category.updateOne({
    $push: { items: lotto._id },
  })

  await PayRate.updateMany({}, {
    $push: {
      lottos: {
        lottoId: lotto._id,
        enabled: true,
        rate: RateNameObject(0),
        commission: RateNameObject(0),
      },
    }
  })

  const admins = await User.find({ type: UserType.ADMIN })

  await User.updateMany({
    payRates: { $exists: false },
  }, {
    payRates: [],
  })

  await User.updateMany({
    _id: {
      $not: {
        $in: admins.map(admin => admin._id)
      }
    },
    parent: { $in: admins.map(admin => admin._id) }
  }, {
    $push: {
      shareRates: {
        lottoId: lotto._id,
        enabled: true,
        receive_rate: 100,
        keep_rate: 100,
        parent_keep_rate: 0,
        downline_rate: 0,
      },
    }
  })

  await User.updateMany({
    _id: {
      $not: {
        $in: admins.map(admin => admin._id)
      }
    },
    parent: {
      $not: {
        $in: admins.map(admin => admin._id)
      }
    }
  }, {
    shareRates: {
      lottoId: lotto._id,
      enabled: true,
      receive_rate: 0,
      keep_rate: 0,
      parent_keep_rate: 0,
      downline_rate: 0,
    },
  })

  await User.updateMany({
    type: {
      $ne: UserType.ASSIT
    }
  }, {
    $push: {
      'payRates.$[].lottos': {
        lottoId: lotto._id,
        enabled: true,
        rate: RateNameObject(0),
        commission: RateNameObject(0),
      },
      minMaxRates: {
        lottoId: lotto._id,
        enabled: true,
        min: RateNameObject(1),
        max: RateNameObject(10000),
      },
      enableLottos: {
        lottoId: lotto._id,
        enabled: true,
      }
    }
  })

  const lottoCategories = await getAllLottoCategories()
  res.json(await Promise.all(lottoCategories.map(serializeLottoCategory))).end()
})

// Path: /api/lotto/:id
route.put('/:id', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)
  const currentUser = req.session.user as IUserDoc

  if (parentUser.type !== UserType.ADMIN)
    return res.status(403).json({ error: { message: 'permission_denied' } }).end()

  const lotto = await Lotto.findById(req.params.id)

  if (!lotto)
    return res.status(404).json({ error: { message: 'not_found' } }).end()

  const enabled = req.body?.enabled || true

  await lotto.updateOne({
    code: req.body?.code || '',
    name: {
      th: req.body?.name?.th || '',
      en: req.body?.name?.en || '',
    },
    openTime: req.body?.openTime || '',
    openInterval: req.body?.openInterval || '',
    closeTime: req.body?.closeTime || '',
    closeInterval: req.body?.closeInterval || '',
    sortOrder: req.body?.sortOrder || 0,
    enabled,
    updatedAt: new Date(),
    updatedBy: currentUser._id,
  })

  // await PayRate.updateMany({}, {
  //   $set: {
  //     'lottos.$[a].enabled': enabled,
  //   },
  // }, {
  //   arrayFilters: [
  //     { 'a.lottoId': lotto._id },
  //   ],
  // })

  // await User.updateMany({}, {
  //   'payRates.$[].lottos.$[a].enabled': enabled,
  //   'shareRates.$[b].enabled': enabled,
  //   'minMaxRates.$[c].enabled': enabled,
  //   'enableLottos.$[d].enabled': enabled,
  // }, {
  //   arrayFilters: [
  //     { 'a.lottoId': lotto._id },
  //     { 'b.lottoId': lotto._id },
  //     { 'c.lottoId': lotto._id },
  //     { 'd.lottoId': lotto._id },
  //   ],
  // })

  const lottoCategories = await getAllLottoCategories()
  res.json(await Promise.all(lottoCategories.map(serializeLottoCategory))).end()
})

// Path: /api/lotto/:id
route.delete('/:id', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const currentUser = req.session.user as IUserDoc

  if (parentUser.type !== UserType.ADMIN)
    return res.status(403).json({ error: { message: 'permission_denied' } }).end()

  const lotto = await Lotto.findById(req.params.id)

  if (!lotto)
    return res.status(404).json({ error: { message: 'not_found' } }).end()

  const category = await LottoCategory.findOne({ items: lotto._id })
  if (category) {
    await category.updateOne({
      $pull: { items: lotto._id },
    })
  }

  await PayRate.updateMany({}, {
    $pull: { lottos: { lottoId: lotto._id } }
  })

  await User.updateMany({}, {
    $pull: {
      'payRates.$[].lottos': {
        lottoId: lotto._id
      },
      shareRates: {
        lottoId: lotto._id
      },
      minMaxRates: {
        lottoId: lotto._id
      },
      enableLottos: {
        lottoId: lotto._id
      }
    },
  })

  // Remove
  await lotto.deleteOne()

  const lottoCategories = await getAllLottoCategories()
  res.json(await Promise.all(lottoCategories.map(serializeLottoCategory))).end()
})

export default route
