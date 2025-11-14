import { Router } from 'express'
import authMiddleware from '../../middleware/auth'
import User, { type IUserDoc, getUser, serializeUser, UserType } from '../../models/user'
import { Types } from 'mongoose'
import LottoPeriod, { ILottoPeriodDoc, LottoPeriodStatus, serializeLottoPeriod, serializeLottoPeriods } from '../../models/lottoPeriod'
import { calculateBillDetail, calculateBillKeep, generateSummary, getSummaryById, Summary, SummaryRecord } from './bill'
import LottoBillSummary, { ILottoBillSummaryDoc } from '../../models/lottoBillSummary'
import LottoBill from '../../models/lottoBill'
import LottoBillDetail from '../../models/lottoBillDetail'
import { Lotto, serializeLotto } from '../../models/lotto'
import Role, { RoleType, serializeRoles } from '../../models/role'
import LimitNumber from '../../models/limitNumber'

const route = Router()

route.get('/detail', authMiddleware, async (req, res) => {
  try {
    const user = await getUser(req.session.user as IUserDoc)

    // สร้างวันที่ปัจจุบันในรูปแบบ YYYY-MM-DD สำหรับเปรียบเทียบ
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayStr = today.toISOString().split('T')[0] // YYYY-MM-DD

    // หา downline members ทั้งหมดด้วย $graphLookup
    const downlineMembers = await User.aggregate([
      {
        $match: {
          _id: user._id
        }
      },
      {
        $graphLookup: {
          from: 'users',
          startWith: '$_id',
          connectFromField: '_id',
          connectToField: 'parent',
          as: 'downline'
        }
      },
      {
        $unwind: '$downline'
      },
      {
        $match: {
          'downline.type': UserType.MEMBER
        }
      },
      {
        $project: {
          _id: '$downline._id'
        }
      }
    ])

    const memberIds = downlineMembers.map(m => m._id)
    const memberObjectIds = memberIds.map(id => new Types.ObjectId(id.toString()))

    const results = await LottoPeriod.aggregate([
      {
        $match: {
          day_rounds: todayStr
        }
      },
      {
        $lookup: {
          from: 'lotto_bills',
          localField: '_id',
          foreignField: 'lottoPeriodId',
          as: 'bills'
        }
      },
      {
        $addFields: {
          bills: {
            $filter: {
              input: '$bills',
              as: 'bill',
              cond: {
                $in: ['$$bill.userId', memberObjectIds]
              }
            }
          }
        }
      },
      {
        $addFields: {
          billIds: {
            $map: {
              input: '$bills',
              as: 'bill',
              in: '$$bill._id'
            }
          }
        }
      },
      {
        $lookup: {
          from: 'lotto_billdetails',
          let: { billIds: '$billIds' },
          pipeline: [
            {
              $match: {
                $expr: {
                  $in: ['$lottoBillId', '$$billIds']
                }
              }
            }
          ],
          as: 'billDetails'
        }
      }
    ])

    res.json({
      success: true,
      periods: await Promise.all(results.map(async result => {
        // คำนวณ betTotal จาก lotto_bills (รวมทั้งหมด)
        let betTotal = 0
        for (const bill of (result.bills ?? [])) {
          betTotal += bill.betTotal ?? 0
        }

        // Debug: Log ข้อมูลเพื่อตรวจสอบ
        console.log('🔍 [Items Detail] Period:', result._id)
        console.log('📦 [Items Detail] Bills count:', result.bills?.length ?? 0)
        console.log('📦 [Items Detail] BillDetails count:', result.billDetails?.length ?? 0)
        
        // หา userOrder จาก keeps
        let userOrder: number | null = null
        const allKeeps: any[] = []
        
        for (const billDetail of (result.billDetails ?? [])) {
          // detail เป็น array ที่มีหลายรายการ
          const details = Array.isArray(billDetail?.detail) ? billDetail.detail : []
          
          // Loop ผ่านแต่ละรายการใน detail array
          for (const detailItem of details) {
            // แต่ละ detailItem มี keeps array
            const keeps = detailItem?.keeps ?? []
            
            // Loop ผ่าน keeps และเก็บไว้
            for (const keep of keeps) {
              allKeeps.push(keep)
              if (keep?.userId?.toString() === user._id.toString()) {
                userOrder = keep.order ?? null
                console.log('✅ [Items Detail] Found userOrder:', userOrder, 'from keep:', keep)
              }
            }
          }
        }
        
        console.log('📊 [Items Detail] Total keeps:', allKeeps.length)
        console.log('📊 [Items Detail] UserOrder:', userOrder)

        // ถ้าไม่มี userOrder แสดงว่าไม่มี me ใน keeps
        if (userOrder === null) {
          return {
            ...(await serializeLottoPeriod(result)),
            betTotal,
            downline: { betDiscount: 0, betRefund: 0, betKeep: 0 },
            me: { betDiscount: 0, betRefund: 0, betKeep: 0 },
            upline: { betDiscount: 0, betRefund: 0, betKeep: 0 },
          }
        }

        // แบ่ง keeps เป็น 3 กลุ่ม
        // downline: order === userOrder - 1 (เพียงลำดับชั้นเดียว)
        // me: order === userOrder และ userId === user._id (user ตาม session)
        // upline: order > userOrder (ทุกคนที่ order มากกว่า me.order)
        const downlineKeeps: any[] = []
        const meKeeps: any[] = []
        const uplineKeeps: any[] = []

        for (const keep of allKeeps) {
          const keepOrder = keep.order ?? 0
          if (keepOrder === userOrder - 1) {
            // downline: เพียงลำดับชั้นเดียว (order = me.order - 1)
            downlineKeeps.push(keep)
          } else if (keepOrder === userOrder && keep?.userId?.toString() === user._id.toString()) {
            // me: user ตาม session (order === me.order และ userId ตรงกัน)
            meKeeps.push(keep)
          } else if (keepOrder > userOrder) {
            // upline: ทุกคนที่ order มากกว่า me.order
            uplineKeeps.push(keep)
          }
        }

        // รวมยอดตามกลุ่ม
        const calculateGroupTotal = (keeps: any[]) => {
          let betDiscount = 0
          let betRefund = 0
          let betKeep = 0
          for (const keep of keeps) {
            betDiscount += keep.bet_discount ?? 0
            betRefund += keep.bet_refund ?? 0
            betKeep += keep.bet_keep ?? 0
          }
          return { betDiscount, betRefund, betKeep }
        }

        const downline = calculateGroupTotal(downlineKeeps)
        const me = calculateGroupTotal(meKeeps)
        const upline = calculateGroupTotal(uplineKeeps)

        return {
          ...(await serializeLottoPeriod(result)),
          betTotal,
          downline,
          me,
          upline,
        }
      })),
    })
  } catch (err) {
    // Log และตอบกลับด้วยข้อความที่อ่านได้เพื่อช่วยดีบัก
    console.error('GET /api/items/detail error:', err)
    res.status(500).json({
      success: false,
      message: err instanceof Error ? err.message : 'internal_error',
    })
  }
})

route.get('/result', authMiddleware, async (req, res) => {
  await getUser(req.session.user as IUserDoc)

  const lottoId = req.query.lotto as string

  const periods = await LottoPeriod.find({
    lottoId: Types.ObjectId.createFromHexString(lottoId),
    status: LottoPeriodStatus.CLOSED,
  }).limit(10).sort({ openAt: -1 }).exec()

  res.json({
    success: true,
    periods: await serializeLottoPeriods(periods),
  })
})

route.post('/by-type', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  const productId = req.body.product
  const periodId = req.body.period

  const lotto = await Lotto.findById(productId)
  const period = await LottoPeriod.findById(periodId)

  if (!lotto || !period) {
    res.json({
      success: false,
      message: 'not_found'
    })
    return
  }

  const totalSummary = generateSummary()
  const typeSummaries: SummaryRecord<Summary> = {}

  await getTypeSummary({ period, userId: user._id, totalSummary, typeSummaries })

  res.json({
    success: true,
    product: await serializeLotto(lotto),
    period: await serializeLottoPeriod(period),
    summary: typeSummaries,
    total: totalSummary,
  })
})

route.post('/by-member', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  const productId = req.body.product
  const periodId = req.body.period

  const lotto = await Lotto.findById(productId)
  const period = await LottoPeriod.findById(periodId)

  if (!lotto || !period) {
    res.json({
      success: false,
      message: 'not_found'
    })
    return
  }

  const childUsers = await User.find({
    parent: user._id,
  })

  const lottoSummaries: SummaryRecord<Summary> = {}
  const totalSummary = generateSummary()

  const userSummaries = await Promise.all(childUsers.map(async child => {
    return {
      user: await serializeUser(child, true),
      ...await getMemberSummary({
        period,
        target: child._id,
        userId: user._id,
        totalSummary,
        lottoSummaries
      }),
    }
  }))

  res.json({
    success: true,
    product: await serializeLotto(lotto),
    period: await serializeLottoPeriod(period),
    summary: userSummaries,
    total: totalSummary,
  })
})


route.post('/by-number', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  const productId = req.body.product
  const periodId = req.body.period

  const lotto = await Lotto.findById(productId)
  const period = await LottoPeriod.findById(periodId)

  if (!lotto || !period) {
    res.json({
      success: false,
      message: 'not_found'
    })
    return
  }

  const [results] = await LottoBillSummary.aggregate([
    {
      $unwind: "$lottobills"
    },
    {
      $match: {
        lottoPeriodId: Types.ObjectId.createFromHexString(periodId)
      }
    },
    {
      $replaceRoot: {
        newRoot: "$lottobills"
      }
    },
    {
      $unwind: "$detail"
    },
    {
      $replaceRoot: {
        newRoot: "$detail"
      }
    },
    {
      $group: {
        _id: {
          typeofbet: "$typeofbet",
          betnumber: "$betnumber"
        },
        details: {
          $push: "$$ROOT",
        },
        count: {
          $sum: 1
        }
      }
    },
    {
      $group: {
        _id: "$_id.typeofbet",
        betnumbers: {
          $push: {
            betnumber: "$_id.betnumber",
            details: "$details",
            count: "$count"
          }
        }
      }
    },
    {
      $project: {
        betnumbers: {
          $sortArray: {
            input: "$betnumbers",
            sortBy: { betnumber: 1 }
          }
        }
      }
    },
    {
      $group: {
        _id: null,
        result: {
          $push: {
            k: "$_id",
            v: "$betnumbers"
          }
        }
      }
    },
    {
      $replaceRoot: {
        newRoot: {
          $arrayToObject: "$result"
        }
      }
    }
  ])

  const limit = await LimitNumber.findOne({
    lottoPeriodId: period._id,
  })

  type RateSummary = {
    sent: number
    discount: number
    refund: number
    total: number
  }

  const meSummaries: Record<string, RateSummary> = {}
  const totalSummary: RateSummary = {
    sent: 0,
    discount: 0,
    refund: 0,
    total: 0
  }

  for (const rateName in results) {
    const limitType = limit?.rates[rateName]
    if (!limitType) continue

    const meSummary: RateSummary = {
      sent: 0,
      discount: 0,
      refund: 0,
      total: 0
    }

    for (const numberResult of results[rateName]) {
      const betnumber = numberResult.betnumber

      const limitNumber = limitType?.find(limit => limit.number === betnumber)
      numberResult.limit = limitNumber?.limit || 0

      let amount = 0
      numberResult.details.forEach(detail => {
        amount += detail.price

        const meIndex = detail.keep?.findIndex(keep => keep.userId.toString() === user._id.toString())
        if (!meIndex || meIndex === -1) return

        const meKeep = detail.keep[meIndex]
        meSummary.sent += meKeep.bet_receive
        meSummary.discount += meKeep.bet_discount
        meSummary.refund += meKeep.bet_refund
        meSummary.total += meKeep.bet_receive + meKeep.bet_discount + meKeep.bet_refund
      })

      numberResult.amount = amount
      delete numberResult.details
    }

    meSummaries[rateName] = meSummary
    totalSummary.sent += meSummary.sent
    totalSummary.discount += meSummary.discount
    totalSummary.refund += meSummary.refund
    totalSummary.total += meSummary.total
  }

  res.json({
    success: true,
    product: await serializeLotto(lotto),
    period: await serializeLottoPeriod(period),
    summary: results,
    type_summary: meSummaries,
    total: totalSummary,
  })
})

route.post('/outstanding/all', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  const lottoId = req.body.product
  const periodId = req.body.period
  const firstRow = req.body.filter.firstRow ?? 0
  const perPage = req.body.filter.perPage ?? 50
  const type = req.body.filter.type ?? 'all' as string
  const no = req.body.filter.no ?? '' as string
  const billNo = req.body.filter.billNo ?? '' as string
  const username = req.body.filter.username ?? '' as string
  const refund = req.body.filter.refund ?? null as boolean | null

  if (!lottoId || !periodId) return res.json({ success: false })

  const aggregation = LottoBillSummary.aggregate([
    {
      $match: {
        "lottobills.detail.keep.userId": user._id,
        "lottoId": Types.ObjectId.createFromHexString(lottoId),
        "lottoPeriodId": Types.ObjectId.createFromHexString(periodId),
      }
    },
    {
      $unwind: "$lottobills"
    },
  ])

  if (billNo?.toString().trim()) {
    aggregation.addFields({
      "lottoBillIdStr": {
        $toString: "$_id"
      }
    })
    aggregation.match({
      "lottobills.status": "open",
      "lottoBillIdStr": {
        $regex: billNo?.toString().trim() ?? ''
      },
    })

    console.log(aggregation)
  } else {
    aggregation.match({
      "lottobills.status": "open"
    })
  }

  aggregation.lookup({
    from: "lotto_periods",
    localField: "lottoPeriodId",
    foreignField: "_id",
    as: "periods"
  })

  aggregation.project({
    _id: "$lottobills._id",
    lottoBillId: "$lottobills.lottoBillId",
    buyer: "$lottobills.buyer",
    betTotal: "$lottobills.betTotal",
    betResult: "$lottobills.betResult",
    betDiscount: "$lottobills.betDiscount",
    betRefund: "$lottobills.betRefund",
    status: "$lottobills.status",
    createdAt: "$lottobills.createdAt",
    note: "$lottobills.note",
    periodDetail: {
      $arrayElemAt: ["$periods", 0]
    },
    details: "$lottobills.detail"
  })

  aggregation.lookup({
    from: "lotto_bills",
    localField: "lottoBillId",
    foreignField: "_id",
    as: "lottoBillDetails"
  })

  aggregation.lookup({
    from: "users",
    localField: "buyer",
    foreignField: "_id",
    as: "buyerDetails"
  })

  aggregation.project({
    id: 1,
    lottoBillId: 1,
    buyer: 1,
    betTotal: 1,
    betResult: 1,
    betDiscount: 1,
    betRefund: 1,
    status: 1,
    createdAt: 1,
    note: 1,
    detail: '$details',
    periodDetail: 1,
    billDetail: {
      $arrayElemAt: ["$lottoBillDetails", 0]
    },
    buyerDetail: {
      $arrayElemAt: ["$buyerDetails", 0]
    },
  })

  aggregation.unwind('$detail')

  const lastFilter = {}
  if (username?.toString().trim()) {
    lastFilter['buyerDetail.username'] = {
      $regex: username?.toString().trim() ?? ''
    }
  }
  if (type !== 'all') {
    lastFilter['detail.typeofbet'] = type
  }
  if (no?.toString().trim()) {
    lastFilter['detail.betnumber'] = {
      $regex: no?.toString().trim() ?? ''
    }
  }
  if (refund !== null) {
    if (refund) {
      lastFilter['betRefund'] = { $gt: 0 }
    } else {
      lastFilter['betRefund'] = 0
    }
  }
  if (Object.keys(lastFilter).length > 0) {
    aggregation.match(lastFilter)
  }

  aggregation.lookup({
    from: "users",
    localField: "detail.keep.userId",
    foreignField: "_id",
    as: "users"
  })

  aggregation.project({
    id: 1,
    lottoBillId: 1,
    buyer: 1,
    betTotal: 1,
    betResult: 1,
    betDiscount: 1,
    betRefund: 1,
    status: 1,
    createdAt: 1,
    note: 1,
    detail: {
      _id: 1,
      typeofbet: 1,
      betnumber: 1,
      price: 1,
      payRate: 1,
      discount: 1,
      result: 1,
      refund: 1,
      remark: 1,
      keep: {
        $map: {
          input: "$detail.keep",
          as: "keep",
          in: {
            $mergeObjects: [
              "$$keep",
              {
                userDetail: {
                  $let: {
                    vars: {
                      user: {
                        $arrayElemAt: [
                          {
                            $filter: {
                              input: "$users",
                              as: "user",
                              cond: {
                                $eq: [
                                  "$$user._id",
                                  "$$keep.userId"
                                ]
                              }
                            }
                          },
                          0
                        ]
                      },
                    },
                    in: {
                      _id: "$$user._id",
                      username: "$$user.username",
                      name: "$$user.name",
                      role: "$$user.role",
                    },
                  },
                }
              }
            ]
          }
        }
      }
    },
    periodDetail: 1,
    billDetail: 1,
    buyerDetail: 1
  })

  aggregation.facet({
    data: [{ $sort: { "createdAt": -1 } }, { $skip: firstRow }, { $limit: perPage }],
    total: [{ $count: "total" }]
  })

  const [results] = await aggregation.exec()


  const currentRole = await user.getRole()
  const underRoles = await Role.find({
    level: {
      $gte: currentRole?.level || 0
    },
  }).sort({ level: -1 })

  res.json({
    success: true,
    total: results.total?.[0]?.total ?? 0,
    roles: await serializeRoles(underRoles),
    data: results.data.map(bill => {
      const keeps = bill.detail.keep
      const meIndex = keeps.findIndex(keep => keep.userId.toString() === user._id.toString())
      const receives: (number | null)[] = []

      let parentReceive = 0
      if (meIndex > 0) {

        for (let i = 0; i < meIndex; i++) {
          const keep = keeps[i]
          parentReceive += keep.bet_receive
        }

        keeps.splice(0, meIndex)
      }

      for (const role of underRoles) {
        const roleIndex = keeps.findIndex(keep => keep.userDetail.role?.toString() === role._id.toString())
        if (roleIndex === -1) {
          receives.push(null)
          continue
        }

        const keep = keeps[roleIndex]
        if (role.type === RoleType.MEMBER) {
          receives.push(-keep.bet_receive)
        } else {
          receives.push(keep.bet_keep)
        }
      }

      if (parentReceive > 0) receives.push(parentReceive)

      return {
        id: bill._id,
        lottoBillId: bill.lottoBillId,
        buyer: bill.buyer,
        betTotal: bill.betTotal,
        betResult: bill.betResult,
        betDiscount: bill.betDiscount,
        betRefund: bill.betRefund,
        status: bill.status,
        createdAt: bill.createdAt,
        note: bill.note,
        detail: {
          id: bill.detail._id,
          typeofbet: bill.detail.typeofbet,
          betnumber: bill.detail.betnumber,
          price: bill.detail.price,
          payRate: bill.detail.payRate,
          discount: bill.detail.discount,
          result: bill.detail.result,
          refund: bill.detail.refund,
          remark: bill.detail.remark,
          receives,
        },
        periodDetail: {
          id: bill.periodDetail?._id,
          name: bill.periodDetail?.name,
          round: bill.periodDetail?.round,
          openAt: bill.periodDetail?.openAt,
          closeAt: bill.periodDetail?.closeAt,
          createdAt: bill.periodDetail?.createdAt,
        },
        billDetail: {
          id: bill.billDetail?._id,
          name: bill.billDetail?.name,
        },
        buyerDetail: {
          id: bill.buyerDetail?._id,
          username: bill.buyerDetail?.username,
          name: bill.buyerDetail?.name,
        }
      }
    })
  })
})

export default route

type GetTypeSummaryOptions = {
  period: ILottoPeriodDoc
  userId: string | Types.ObjectId
  open?: boolean
  totalSummary: Summary
  typeSummaries: SummaryRecord<Summary>
}




async function getTypeSummary({ period, userId, open, totalSummary, typeSummaries }: GetTypeSummaryOptions) {
  const userIdObjectId = typeof userId === 'string' ? Types.ObjectId.createFromHexString(userId) : userId

  // หา user object เพื่อใช้ใน $graphLookup
  const user = await User.findById(userIdObjectId)
  if (!user) {
    return generateSummary()
  }

  // หา downline members ทั้งหมดด้วย $graphLookup
  const downlineMembers = await User.aggregate([
    {
      $match: {
        _id: user._id
      }
    },
    {
      $graphLookup: {
        from: 'users',
        startWith: '$_id',
        connectFromField: '_id',
        connectToField: 'parent',
        as: 'downline'
      }
    },
    {
      $unwind: '$downline'
    },
    {
      $match: {
        'downline.type': UserType.MEMBER
      }
    },
    {
      $project: {
        _id: '$downline._id'
      }
    }
  ])

  const memberIds = downlineMembers.map(m => m._id)
  const memberObjectIds = memberIds.map(id => new Types.ObjectId(id.toString()))

  // ดึงข้อมูลจาก lotto_bills
  const bills = await LottoBill.find({
    lottoPeriodId: period._id,
    userId: { $in: memberObjectIds }
  })

  if (bills.length === 0) {
    return generateSummary()
  }

  const billIds = bills.map(bill => bill._id)

  // ดึงข้อมูลจาก lotto_billdetails โดยใช้ aggregation เพื่อให้ได้ detail array
  const billDetailsResults = await LottoBillDetail.aggregate([
    {
      $match: {
        lottoBillId: { $in: billIds }
      }
    }
  ])

  // หา userOrder จาก keeps
  let userOrder: number | null = null
  
  for (const billDetail of billDetailsResults) {
    // detail เป็น array ที่มีหลายรายการ (อาจจะเป็น nested field หรือ populate)
    const details = Array.isArray((billDetail as any)?.detail) ? (billDetail as any).detail : []
    
    for (const detailItem of details) {
      const keeps = detailItem?.keeps ?? []
      
      for (const keep of keeps) {
        if (keep?.userId?.toString() === userIdObjectId.toString()) {
          userOrder = keep.order ?? null
          break
        }
      }
      if (userOrder !== null) break
    }
    if (userOrder !== null) break
  }

  // ถ้าไม่มี userOrder แสดงว่าไม่มี me ใน keeps
  if (userOrder === null) {
    return generateSummary()
  }

  // กำหนด typeofbet ทั้งหมดที่ต้องการ
  const typeOfBetList = ['3บน', '3โต้ด', '3ล่าง', '2บน', '2ล่าง', 'วิ่งบน', 'วิ่งล่าง']

  // สร้าง object เพื่อเก็บข้อมูลตาม typeofbet
  const typeOfBetData: Record<string, {
    downline: { betKeep: number, betDiscount: number, betReceive: number },
    me: { betKeep: number, betDiscount: number, betReceive: number },
    upline: { betKeep: number, betDiscount: number, betReceive: number },
    totalPrice: number // ยอดแทงรวมจริง (price) จาก detailItem
  }> = {}

  // Initialize สำหรับแต่ละ typeofbet
  for (const typeOfBet of typeOfBetList) {
    typeOfBetData[typeOfBet] = {
      downline: { betKeep: 0, betDiscount: 0, betReceive: 0 },
      me: { betKeep: 0, betDiscount: 0, betReceive: 0 },
      upline: { betKeep: 0, betDiscount: 0, betReceive: 0 },
      totalPrice: 0
    }
  }

  // วนลูปผ่าน billDetails และแยกตาม typeofbet
  for (const billDetail of billDetailsResults) {
    const details = Array.isArray((billDetail as any)?.detail) ? (billDetail as any).detail : []
    
    for (const detailItem of details) {
      const typeofbet = detailItem?.typeofbet
      if (!typeofbet || !typeOfBetList.includes(typeofbet)) {
        continue
      }

      const keeps = detailItem?.keeps ?? []
      
      // แบ่ง keeps เป็น 3 กลุ่มตาม typeofbet
      // downline: order === userOrder - 1 (เพียงลำดับชั้นเดียว)
      // me: order === userOrder และ userId === userIdObjectId (user ตาม session)
      // upline: order > userOrder (ทุกคนที่ order มากกว่า me.order)
      const downlineKeeps: any[] = []
      const meKeeps: any[] = []
      const uplineKeeps: any[] = []

      for (const keep of keeps) {
        const keepOrder = keep.order ?? 0
        if (keepOrder === userOrder - 1) {
          // downline: เพียงลำดับชั้นเดียว (order = me.order - 1)
          downlineKeeps.push(keep)
        } else if (keepOrder === userOrder && keep?.userId?.toString() === userIdObjectId.toString()) {
          // me: user ตาม session (order === me.order และ userId ตรงกัน)
          meKeeps.push(keep)
        } else if (keepOrder > userOrder) {
          // upline: ทุกคนที่ order มากกว่า me.order
          uplineKeeps.push(keep)
        }
      }

      // คำนวณยอดตามกลุ่มสำหรับ typeofbet นี้
      const calculateGroupTotal = (keeps: any[]) => {
        let betDiscount = 0
        let betReceive = 0
        let betKeep = 0
        for (const keep of keeps) {
          betDiscount += keep.bet_discount ?? 0
          betReceive += keep.bet_receive ?? 0
          betKeep += keep.bet_keep ?? 0
        }
        return { betDiscount, betReceive, betKeep }
      }

      const downline = calculateGroupTotal(downlineKeeps)
      const me = calculateGroupTotal(meKeeps)
      const upline = calculateGroupTotal(uplineKeeps)

      // เก็บยอดแทงจริง (price) จาก detailItem สำหรับคำนวณ total.collect
      const price = detailItem?.price ?? 0
      typeOfBetData[typeofbet].totalPrice += price

      // รวมยอดเข้าไปใน typeOfBetData
      typeOfBetData[typeofbet].downline.betKeep += -(me.betKeep + upline.betKeep)
      typeOfBetData[typeofbet].downline.betDiscount += -(me.betDiscount + upline.betDiscount)
      typeOfBetData[typeofbet].downline.betReceive += -(me.betKeep + upline.betKeep)

      typeOfBetData[typeofbet].me.betKeep += me.betKeep
      typeOfBetData[typeofbet].me.betDiscount += me.betDiscount
      typeOfBetData[typeofbet].me.betReceive += me.betReceive

      typeOfBetData[typeofbet].upline.betKeep += upline.betKeep
      typeOfBetData[typeofbet].upline.betDiscount += upline.betDiscount
      typeOfBetData[typeofbet].upline.betReceive += upline.betReceive
    }
  }

  // Map ไปยัง Summary type สำหรับแต่ละ typeofbet
  for (const typeOfBet of typeOfBetList) {
    const data = typeOfBetData[typeOfBet]
    const typeSummary = getSummaryById(typeSummaries, typeOfBet)
    
    // คำนวณ total collect สำหรับ typeofbet นี้ (ใช้ยอดแทงจริง totalPrice แทนผลรวม betKeep)
    // totalPrice คือยอดแทงรวมจริง (price) จาก detailItem ทั้งหมด
    typeSummary.total.collect += data.totalPrice
    totalSummary.total.collect += data.totalPrice

    // Downline (child)
    typeSummary.child.keep += -(data.me.betKeep + data.upline.betKeep)
    typeSummary.child.discount += data.downline.betDiscount
    typeSummary.child.receive += -(data.me.betKeep + data.upline.betKeep)

    totalSummary.child.keep += -(data.me.betKeep + data.upline.betKeep)
    totalSummary.child.discount += data.downline.betDiscount
    totalSummary.child.receive +=-(data.me.betKeep + data.upline.betKeep)

    // Me
    typeSummary.me.keep += data.me.betKeep
    typeSummary.me.discount += data.me.betDiscount
    typeSummary.me.receive += data.me.betReceive

    totalSummary.me.keep += data.me.betKeep
    totalSummary.me.discount += data.me.betDiscount
    totalSummary.me.receive += data.me.betReceive

    // Upline (parent)
    typeSummary.parent.keep += data.upline.betKeep
    typeSummary.parent.discount += data.upline.betDiscount
    typeSummary.parent.receive += data.upline.betReceive

    totalSummary.parent.keep += data.upline.betKeep
    totalSummary.parent.discount += data.upline.betDiscount
    totalSummary.parent.receive += data.upline.betReceive
    
  }

  return generateSummary()
}

type GetMemberSummaryOptions = {
  period: ILottoPeriodDoc
  userId: string | Types.ObjectId
  target: string | Types.ObjectId
  open?: boolean
  totalSummary: Summary
  lottoSummaries: SummaryRecord<Summary>
}

async function getMemberSummary({ period, target, userId, open, totalSummary, lottoSummaries }: GetMemberSummaryOptions) {
  const targetUserId = typeof target === 'string' ? Types.ObjectId.createFromHexString(target) : target

  const results = await LottoBillSummary.aggregate<ILottoBillSummaryDoc>([
    {
      $match: {
        lottoPeriodId: period._id,
        status: open ? LottoPeriodStatus.OPEN : LottoPeriodStatus.CLOSED,
        "lottobills.keep.userId": targetUserId
      }
    },
    {
      $project: {
        _id: 1,
        lottoPeriodId: 1,
        lottoId: 1,
        name: 1,
        status: 1,
        lottobills: {
          $filter: {
            input: "$lottobills",
            as: "lottobill",
            cond: {
              $gt: [
                {
                  $size: {
                    $filter: {
                      input: "$$lottobill.keep",
                      as: "keep",
                      cond: {
                        $eq: [
                          "$$keep.userId",
                          targetUserId
                        ]
                      }
                    }
                  }
                },
                0
              ]
            }
          }
        },
      }
    },
  ])

  const summary = generateSummary()

  for (const result of results) {
    const lottoSummary = getSummaryById(lottoSummaries, result.lottoId.toString())

    for (const bill of result.lottobills) {
      summary.total.collect += bill.betTotal
      lottoSummary.total.collect += bill.betTotal
      totalSummary.total.collect += bill.betTotal
      const calculatedResult = calculateBillKeep(userId, bill.keep)
      if (!calculatedResult) continue

      const {
        parentDetail,
        parentSent,
        parentDiscount,
        parentRefund,
        parentTotal,
        meSent,
        meDiscount,
        meRefund,
        meTotal,
        childDetail,
        childSent,
        childDiscount,
        childRefund,
        childTotal,
        memberTotal,
      } = calculatedResult

      // Summary Parent
      if (parentDetail) {
        summary.parent.keep += 0 // parentSent = 0, ไม่มี bet_keep สำหรับ parent
        summary.parent.discount += parentDiscount
        summary.parent.receive += parentRefund // parentRefund คือ bet_receive

        lottoSummary.parent.keep += 0
        lottoSummary.parent.discount += parentDiscount
        lottoSummary.parent.receive += parentRefund

        totalSummary.parent.keep += 0
        totalSummary.parent.discount += parentDiscount
        totalSummary.parent.receive += parentRefund
      }

      // Summary Me
      summary.me.keep += meSent // meSent = meDetail.bet_keep
      summary.me.discount += meDiscount
      summary.me.receive += meRefund // meRefund คือ bet_receive

      lottoSummary.me.keep += meSent
      lottoSummary.me.discount += meDiscount
      lottoSummary.me.receive += meRefund

      totalSummary.me.keep += meSent
      totalSummary.me.discount += meDiscount
      totalSummary.me.receive += meRefund

      // Summary child
      if (childDetail) {
        summary.child.keep += 0 // childSent ไม่ใช่ bet_keep, ไม่มี bet_keep สำหรับ child
        summary.child.discount += childDiscount
        summary.child.receive += childRefund // childRefund คือ bet_receive

        lottoSummary.child.keep += 0
        lottoSummary.child.discount += childDiscount
        lottoSummary.child.receive += childRefund

        totalSummary.child.keep += 0
        totalSummary.child.discount += childDiscount
        totalSummary.child.receive += childRefund
      }

      // Summary Total Net
      summary.total.net += memberTotal
      lottoSummary.total.net += memberTotal
      totalSummary.total.net += memberTotal
    }
  }

  return summary
}
