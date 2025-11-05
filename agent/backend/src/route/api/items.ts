import { Router } from 'express'
import authMiddleware from '../../middleware/auth'
import User, { type IUserDoc, getUser, serializeUser } from '../../models/user'
import { Types } from 'mongoose'
import LottoPeriod, { ILottoPeriodDoc, LottoPeriodStatus, serializeLottoPeriod, serializeLottoPeriods } from '../../models/lottoPeriod'
import { calculateBillDetail, generateSummary, getSummaryById, Summary, SummaryRecord } from './bill'
import LottoBillSummary, { ILottoBillSummaryDoc } from '../../models/lottoBillSummary'
import { Lotto, serializeLotto } from '../../models/lotto'
import Role, { RoleType, serializeRoles } from '../../models/role'
import LimitNumber from '../../models/limitNumber'

const route = Router()

route.get('/detail', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  // สร้างวันที่ปัจจุบันในรูปแบบ YYYY-MM-DD สำหรับเปรียบเทียบ
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todayStr = today.toISOString().split('T')[0] // YYYY-MM-DD

  const results = await LottoPeriod.aggregate([
    {
      $match: {
        status: LottoPeriodStatus.OPEN,
        // เพิ่มเงื่อนไขกรองตาม day_round = วันปัจจุบัน
        day_round: todayStr
      }
    },
    {
      $lookup: {
        from: 'lotto_billsumaries',
        localField: '_id',
        foreignField: 'lottoPeriodId',
        as: 'bills'
      }
    },
  ])

  res.json({
    success: true,
    periods: await Promise.all(results.map(async result => {
      let betDiscount = 0, betRefund = 0, betKeep = 0, betTotal = 0

      for (const bill of result.bills) {
        for (const subBill of bill.lottobills) {
          betDiscount += subBill.betDiscount
          betRefund += subBill.betRefund
          betTotal += subBill.betTotal

          for (const detail of subBill.detail) {
            for (const keep of detail.keep) {
              if (keep.userId.toString() === user._id.toString()) {
                betKeep += keep.bet_keep
              }
            }
          }
        }
      }

      return {
        ...(await serializeLottoPeriod(result)),
        betDiscount,
        betRefund,
        betKeep,
        betTotal,
      }
    })),
  })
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

  const results = await LottoBillSummary.aggregate<ILottoBillSummaryDoc>([
    {
      $match: {
        lottoPeriodId: period._id,
        status: open ? LottoPeriodStatus.OPEN : LottoPeriodStatus.CLOSED,
        "lottobills.detail.keep.userId": userIdObjectId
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
                      input: "$$lottobill.detail",
                      as: "detail",
                      cond: {
                        $gt: [
                          {
                            $size: {
                              $filter: {
                                input:
                                  "$$detail.keep",
                                as: "keep",
                                cond: {
                                  $eq: [
                                    "$$keep.userId",
                                    userIdObjectId
                                  ]
                                }
                              }
                            }
                          },
                          0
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
    for (const bill of result.lottobills) {
      totalSummary.total.collect += bill.betTotal

      for (const detail of bill.detail) {
        const typeSummary = getSummaryById(typeSummaries, detail.typeofbet.toString())

        typeSummary.total.collect += bill.betTotal

        const calculatedResult = calculateBillDetail(userId, detail)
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
        } = calculatedResult

        // Summary Parent
        if (parentDetail) {
          typeSummary.parent.sent += parentSent
          typeSummary.parent.discount += parentDiscount
          typeSummary.parent.refund += parentRefund
          typeSummary.parent.total += parentTotal

          totalSummary.parent.sent += parentSent
          totalSummary.parent.discount += parentDiscount
          totalSummary.parent.refund += parentRefund
          totalSummary.parent.total += parentTotal
        }

        // Summary Me
        typeSummary.me.sent += meSent
        typeSummary.me.discount += meDiscount
        typeSummary.me.refund += meRefund
        typeSummary.me.total += meTotal

        totalSummary.me.sent += meSent
        totalSummary.me.discount += meDiscount
        totalSummary.me.refund += meRefund
        totalSummary.me.total += meTotal

        // Summary child
        if (childDetail) {
          typeSummary.child.sent += childSent
          typeSummary.child.discount += childDiscount
          typeSummary.child.refund += childRefund
          typeSummary.child.total += childTotal

          totalSummary.child.sent += childSent
          totalSummary.child.discount += childDiscount
          totalSummary.child.refund += childRefund
          totalSummary.child.total += childTotal
        }
      }
    }
  }

  return summary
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
        "lottobills.detail.keep.userId": targetUserId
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
                      input: "$$lottobill.detail",
                      as: "detail",
                      cond: {
                        $gt: [
                          {
                            $size: {
                              $filter: {
                                input:
                                  "$$detail.keep",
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

      for (const detail of bill.detail) {
        const calculatedResult = calculateBillDetail(userId, detail)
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
          summary.parent.sent += parentSent
          summary.parent.discount += parentDiscount
          summary.parent.refund += parentRefund
          summary.parent.total += parentTotal

          lottoSummary.parent.sent += parentSent
          lottoSummary.parent.discount += parentDiscount
          lottoSummary.parent.refund += parentRefund
          lottoSummary.parent.total += parentTotal

          totalSummary.parent.sent += parentSent
          totalSummary.parent.discount += parentDiscount
          totalSummary.parent.refund += parentRefund
          totalSummary.parent.total += parentTotal
        }

        // Summary Me
        summary.me.sent += meSent
        summary.me.discount += meDiscount
        summary.me.refund += meRefund
        summary.me.total += meTotal

        lottoSummary.me.sent += meSent
        lottoSummary.me.discount += meDiscount
        lottoSummary.me.refund += meRefund
        lottoSummary.me.total += meTotal

        totalSummary.me.sent += meSent
        totalSummary.me.discount += meDiscount
        totalSummary.me.refund += meRefund
        totalSummary.me.total += meTotal

        // Summary child
        if (childDetail) {
          summary.child.sent += childSent
          summary.child.discount += childDiscount
          summary.child.refund += childRefund
          summary.child.total += childTotal

          lottoSummary.child.sent += childSent
          lottoSummary.child.discount += childDiscount
          lottoSummary.child.refund += childRefund
          lottoSummary.child.total += childTotal

          totalSummary.child.sent += childSent
          totalSummary.child.discount += childDiscount
          totalSummary.child.refund += childRefund
          totalSummary.child.total += childTotal
        }

        // Summary Total Net
        summary.total.net += memberTotal
        lottoSummary.total.net += memberTotal
        totalSummary.total.net += memberTotal
      }
    }
  }

  return summary
}
