import { Router } from 'express'
import authMiddleware from '../../middleware/auth'
import { type IUserDoc, getUser } from '../../models/user'
import LimitLotto, { serializeLimitLottos } from '../../models/limitLotto'
import type { ILimitLotto, ILimitLottoItem } from '../../models/limitLotto'
import LimitNumber, { serializeLimitNumber } from '../../models/limitNumber'
import type { ILimitNumber, ILimitNumberDetail } from '../../models/limitNumber'
import { Types } from 'mongoose'
import { IRateName } from '../../models/payRate'

const route = Router()

route.get('/lotto', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)

  const limit = await LimitLotto.findOne({ userId: parentUser._id })
  res.json(await serializeLimitLottos(limit)).end()
})

type LimitLottoPostBody = Array<{
  lottoId: string
  rates: Partial<Record<IRateName, number>>
}>

route.post('/lotto', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)
  const body = req.body as LimitLottoPostBody

  // หา document ที่มีอยู่หรือสร้างใหม่
  let limitDoc = await LimitLotto.findOne({ userId: parentUser._id })
  
  if (!limitDoc) {
    limitDoc = new LimitLotto({
      userId: parentUser._id,
      lottos: {},
    })
  }

  // ตรวจสอบว่า lottos มีอยู่หรือไม่
  if (!limitDoc.lottos || typeof limitDoc.lottos !== 'object') {
    limitDoc.lottos = {}
  }

  // อัพเดทข้อมูลแต่ละหวย
  for (const limit of body) {
    const lottoIdStr = limit.lottoId.toString()
    const lottosObj = limitDoc.lottos as Record<string, ILimitLottoItem>
    
    lottosObj[lottoIdStr] = {
      rates: limit.rates || {},
    }
  }

  // ระบุว่า field lottos ถูกแก้ไข (จำเป็นสำหรับ Mixed type)
  limitDoc.markModified('lottos')
  await limitDoc.save()

  // ดึงข้อมูลล่าสุดและส่งกลับ
  const updatedLimit = await LimitLotto.findOne({ userId: parentUser._id })
  res.json(await serializeLimitLottos(updatedLimit)).end()
})

route.get('/number', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)

  const lottoId = req.query.lotto as string
  const lottoPeriodId = req.query.period as string

  const limit = await LimitNumber.findOne({
    userId: parentUser._id,
    lottoId: Types.ObjectId.createFromHexString(lottoId),
    lottoPeriodId: Types.ObjectId.createFromHexString(lottoPeriodId)
  })
  if (!limit) return res.json(null).end()
  res.json(await serializeLimitNumber(limit)).end()
})

type LimitNumberPostBody = (ILimitNumber & {
  userId: string
  lottoId: string
  lottoPeriodId: string
})[]

function permutation(str: string): string[] {
  if (str.length <= 1) return [str];
  const result: string[] = [];
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    const remainingChars = str.slice(0, i) + str.slice(i + 1);
    for (const perm of permutation(remainingChars)) {
      result.push(char + perm);
    }
  }
  return result;
}

route.post('/number', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)
  const lottoId = req.body.lotto as string
  const lottoPeriodId = req.body.period as string
  const rateName = req.body.rate as IRateName
  const number = req.body.number as string
  const amount = req.body.amount as number
  const shuffle = req.body.shuffle as boolean
  const links = req.body.links as IRateName[]

  const numbers: string[] = []
  if (shuffle) {
    numbers.push(...permutation(number))
  } else {
    numbers.push(number)
  }

  const rates = [rateName]
  if (Array.isArray(links) && links.length > 0) {
    rates.push(...links)
  }

  const limitNumbers: Record<string, { $each: ILimitNumberDetail[], $sort: { number: number } }> = {}
  for (const rate of rates) {
    limitNumbers[`rates.${rate}`] = {
      $each: numbers.map(n => ({
        number: n,
        limit: amount
      })),
      $sort: { number: 1 },
    }
  }

  await LimitNumber.updateOne({
    userId: parentUser._id,
    lottoId: Types.ObjectId.createFromHexString(lottoId),
    lottoPeriodId: Types.ObjectId.createFromHexString(lottoPeriodId),
  }, {
    userId: parentUser._id,
    lottoId: Types.ObjectId.createFromHexString(lottoId),
    lottoPeriodId: Types.ObjectId.createFromHexString(lottoPeriodId),
    $push: limitNumbers,
  }, {
    upsert: true
  })


  const limit = await LimitNumber.findOne({
    userId: parentUser._id,
    lottoId: Types.ObjectId.createFromHexString(lottoId),
    lottoPeriodId: Types.ObjectId.createFromHexString(lottoPeriodId)
  })
  if (!limit) return res.json(null).end()
  res.json(await serializeLimitNumber(limit)).end()
})

route.put('/number', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)
  const lottoId = req.body.lotto as string
  const lottoPeriodId = req.body.period as string
  const rateName = req.body.rate as IRateName
  const numbers = req.body.numbers as string[]
  const amount = req.body.amount as number

  await LimitNumber.updateOne({
    userId: parentUser._id,
    lottoId: Types.ObjectId.createFromHexString(lottoId),
    lottoPeriodId: Types.ObjectId.createFromHexString(lottoPeriodId),
  }, {
    $set: {
      [`rates.${rateName}.$[x].limit`]: amount,
    }
  }, {
    arrayFilters: [
      { 'x.number': { $in: numbers } },
    ],
  })

  const limit = await LimitNumber.findOne({
    userId: parentUser._id,
    lottoId: Types.ObjectId.createFromHexString(lottoId),
    lottoPeriodId: Types.ObjectId.createFromHexString(lottoPeriodId)
  })
  if (!limit) return res.json(null).end()
  res.json(await serializeLimitNumber(limit)).end()
})

route.delete('/number', authMiddleware, async (req, res) => {
  const parentUser = await getUser(req.session.user as IUserDoc)
  const lottoId = req.body.lotto as string
  const lottoPeriodId = req.body.period as string
  const rateName = req.body.rate as IRateName
  const numbers = req.body.numbers as string[]

  await LimitNumber.updateOne({
    userId: parentUser._id,
    lottoId: Types.ObjectId.createFromHexString(lottoId),
    lottoPeriodId: Types.ObjectId.createFromHexString(lottoPeriodId),
  }, {
    $pull: {
      [`rates.${rateName}`]: {
        number: { $in: numbers }
      }
    }
  })

  const limit = await LimitNumber.findOne({
    userId: parentUser._id,
    lottoId: Types.ObjectId.createFromHexString(lottoId),
    lottoPeriodId: Types.ObjectId.createFromHexString(lottoPeriodId)
  })
  if (!limit) return res.json(null).end()
  res.json(await serializeLimitNumber(limit)).end()
})

export default route
