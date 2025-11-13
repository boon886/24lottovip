import { ILottoBillSummaryDoc } from './../../models/lottoBillSummary';
import { Router } from 'express'
import { Types } from 'mongoose'
import authMiddleware from '../../middleware/auth'
import LottoPeriod, { LottoPeriodStatus } from '../../models/lottoPeriod'
import { Lotto, serializeLotto } from '../../models/lotto'
import User, { getUser, type IUserDoc, serializeUser, UserType } from '../../models/user'
import LottoBillSummary, { ILottoBillSummaryBill } from '../../models/lottoBillSummary'
import LottoBill from '../../models/lottoBill'
import LottoBillDetail from '../../models/lottoBillDetail'

export type Summary = {
  child: {
    keep: number
    discount: number
    receive: number
    refund: number
  }
  parent: {
    keep: number
    discount: number
    receive: number
    refund: number
  }
  me: {
    keep: number
    discount: number
    receive: number
    refund: number
  }
  total: {
    collect: number
    net: number
  }
}

export type SummaryRecord<T extends Summary> = Record<string, T>

const route = Router()

// รองรับฟังก์ชัน calculateBillDetail เดิม โดยกำหนด type ภายในไฟล์ให้สอดคล้องกับข้อมูล keep
type ILottoBillSummaryBillDetail = {
  keep: Array<{
    userId: Types.ObjectId | string
    bet_keep: number
    bet_discount: number
    bet_refund: number
    bet_receive: number
  }>
}

route.post('/filter', authMiddleware, async (req, res) => {
  const userId = req.body.userId

  const agentPromise = User.find({
    type: UserType.AGENT,
    parent: Types.ObjectId.createFromHexString(userId)
  }).then(users => Promise.all(users.map(user => serializeUser(user, true))))

  const memberPromise = User.find({
    type: UserType.MEMBER,
    parent: Types.ObjectId.createFromHexString(userId)
  }).then(users => Promise.all(users.map(user => serializeUser(user, true))))

  const [agents, members] = await Promise.all([agentPromise, memberPromise])

  res.send({
    agents,
    members,
  })
})

//=====================================================
route.post('/winlose/totalnew', authMiddleware, async (req, res) => {
  // const user = await getUser(req.session.user as IUserDoc)

  const startDateStr = req.body.startDate as string // รูปแบบ: 'YYYY-MM-DD'
  const endDateStr = req.body.endDate as string // รูปแบบ: 'YYYY-MM-DD'
  const lottos = req.body.lottos ?? [] as string[]
  const childs = req.body.childs ?? [] as string[]
  const userId = req.body.userId ?? '' as string

  // สร้าง query condition สำหรับ lottoId
  const lottoIdCondition = lottos.length > 0 ? {
    lottoId: {
      $in: lottos.map(Types.ObjectId.createFromHexString),
    }
  } : {}

  // สร้าง array ของวันที่ระหว่าง startDate ถึง endDate (สำหรับค้นหาด้วย day_rounds)
  // ใช้รูปแบบ 'YYYY-MM-DD' โดยตรงจาก string ที่รับมา
  const dateRange: string[] = []
  
  if (startDateStr === endDateStr) {
    // ถ้าเป็นวันที่เดียวกัน ใช้วันที่นั้นเลย
    dateRange.push(startDateStr)
  } else {
    // ถ้าเป็นช่วงวันที่ ต้องสร้าง array ของวันที่ทั้งหมด
    const start = new Date(startDateStr + 'T00:00:00')
    const end = new Date(endDateStr + 'T23:59:59')
    
    const currentDate = new Date(start)
    while (currentDate <= end) {
      // ใช้รูปแบบ YYYY-MM-DD โดยตรง (ไม่ใช้ toISOString เพราะอาจเปลี่ยน timezone)
      const year = currentDate.getFullYear()
      const month = String(currentDate.getMonth() + 1).padStart(2, '0')
      const day = String(currentDate.getDate()).padStart(2, '0')
      const dateStr = `${year}-${month}-${day}`
      dateRange.push(dateStr)
      
      // เพิ่ม 1 วัน
      currentDate.setDate(currentDate.getDate() + 1)
    }
  }

  // ใช้ day_rounds ในการค้นหาแทน openAt
  // ฟิลด์ที่กำหนดไว้คือ day_rounds เท่านั้น
  const dayRoundCondition = {
    day_rounds: { $in: dateRange }
  }

  // รวมเงื่อนไขทั้งหมด
  // กรองเฉพาะ periods ที่มี status เป็น CLOSED เท่านั้น
  const query: any = {
    ...lottoIdCondition,
    ...dayRoundCondition,
    status: LottoPeriodStatus.CLOSED,
  }

  const periods = await LottoPeriod.find(query)

  // แปลง userId เป็น ObjectId
  const userIdObjectId = Types.ObjectId.createFromHexString(userId)

  // ค้นหา downline members ทั้งหมดของ userId ที่มี type = MEMBER
  const downlineMembers = await User.aggregate([
    {
      $match: {
        _id: userIdObjectId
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

  // ค้นหา lotto_bills จาก periods และ memberIds
  const periodIds = periods.map(period => period._id)
  
  const lottoBills = await LottoBill.find({
    lottoPeriodId: { $in: periodIds },
    userId: { $in: memberObjectIds }
  })

  // ดึง lottoBillIds เพื่อใช้ค้นหา lotto_billdetails
  const lottoBillIds = lottoBills.map(bill => bill._id)

  // ค้นหา lotto_billdetails จาก lottoBillIds
  const lottoBillDetails = await LottoBillDetail.find({
    lottoBillId: { $in: lottoBillIds }
  })

  res.json({
    periods: periods.map(period => ({ 
      id: period._id, 
      openAt: period.openAt, 
      closeAt: period.closeAt, 
      status: period.status 
    })),
    downlineMembers: memberIds.map(id => id.toString()),
    lottoBills: lottoBills.map(bill => ({
      id: bill._id,
      lottoId: bill.lottoId,
      lottoPeriodId: bill.lottoPeriodId,
      userId: bill.userId,
      betTotal: bill.betTotal,
      betResult: bill.betResult,
      betDiscount: bill.betDiscount,
      betRefund: bill.betRefund,
      status: bill.status,
      createdAt: bill.createdAt
    })),
    lottoBillDetails: lottoBillDetails.map(detail => ({
      id: detail._id,
      lottoBillId: detail.lottoBillId,
      lottoId: detail.lottoId,
      lottoPeriodId: detail.lottoPeriodId,
      typeofbet: detail.typeofbet,
      betnumber: detail.betnumber,
      price: detail.price,
      payRate: detail.payRate,
      discount: detail.discount,
      result: detail.result,
      refund: detail.refund,
      remark: detail.remark,
      timestamp: detail.timestamp
    }))
  })
  
})


//====================================================
route.post('/winlose/total', authMiddleware, async (req, res) => {
  // const user = await getUser(req.session.user as IUserDoc)

  const startDate = new Date(req.body.startDate as string)
  const endDate = new Date(req.body.endDate as string)
  const lottos = req.body.lottos ?? [] as string[]
  const childs = req.body.childs ?? [] as string[]
  const userId = req.body.userId ?? '' as string
  // เพิ่ม parameter เพื่อให้เลือกได้ว่าจะดู OPEN หรือ CLOSED หรือทั้งสอง
  const includeOpen = req.body.includeOpen ?? false as boolean

  // startDate.setUTCHours
  startDate.setHours(0, 0, 0)
  endDate.setHours(23, 59, 59)

  // แก้ไขให้รองรับทั้ง OPEN และ CLOSED status
  const periodStatusFilter = includeOpen 
    ? { $in: [LottoPeriodStatus.OPEN, LottoPeriodStatus.CLOSED] }
    : LottoPeriodStatus.CLOSED

  const periods = await LottoPeriod.find({
    openAt: {
      $gte: startDate,
      $lte: endDate,
    },
    lottoId: {
      $in: lottos.length > 0 ? lottos.map(Types.ObjectId.createFromHexString) : [],
    },
    status: periodStatusFilter
  })

  const userData = await User.findById(userId)
  const childUsers = await User.find({
    parent: Types.ObjectId.createFromHexString(userId),
    _id: {
      $in: childs.length > 0 ? childs.map(Types.ObjectId.createFromHexString) : []
    }
  })

  const lottoSummaries: SummaryRecord<Summary> = {}
  const totalSummary = generateSummary()

  const userSummaries = await Promise.all(childUsers.map(async child => {
    return {
      user: await serializeUser(child),
      ...await getBillSummaryNew({
        startDate,
        endDate,
        lottos,
        target: child._id,
        userId: Types.ObjectId.createFromHexString(userId),
        totalSummary,
        lottoSummaries,
        open: includeOpen
      }),
    }
  }))

  res.json({
    product_summary: await makeLottoSummary(lottoSummaries),
    user_summary: userSummaries,
    total_user_summary: totalSummary,
    total_product_summary: totalSummary,
    user: await serializeUser(userData as IUserDoc, true),
    startDate,
    endDate,
    periods: periods.map(period => ({ id: period._id, openAt: period.openAt, closeAt: period.closeAt, status: period.status }))
  })
})

route.post('/open/total', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  const lottoId = req.body.lotto
  const firstRow = req.body.firstRow ?? 0
  const perPage = req.body.perPage ?? 10
  const username = req.body.username ?? '' as string
  const billNo = req.body.billNo ?? '' as string

  const aggregation = LottoBillSummary.aggregate([
    {
      $match: {
        "lottobills.detail.keep.userId": user._id,
        ...(lottoId ? {
          "lottoId": Types.ObjectId.createFromHexString(lottoId),
        } : {}),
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
      "lottobills.status": LottoPeriodStatus.OPEN,
      "lottoBillIdStr": {
        $regex: billNo?.toString().trim() ?? ''
      },
    })
  } else {
    aggregation.match({
      "lottobills.status": LottoPeriodStatus.OPEN,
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
    detail: "$lottobills.detail"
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
    detailCount: {
      $size: "$detail"
    },
    periodDetail: 1,
    billDetail: {
      $arrayElemAt: ["$lottoBillDetails", 0]
    },
    buyerDetail: {
      $arrayElemAt: ["$buyerDetails", 0]
    },
  })

  if (username?.toString().trim()) {
    aggregation.match({
      'buyerDetail.username': {
        $regex: username?.toString().trim() ?? ''
      },
    })
  }

  aggregation.facet({
    data: [{ $sort: { "createdAt": -1 } }, { $skip: firstRow }, { $limit: perPage }],
    total: [{ $count: "total" }]
  })

  const [results] = await aggregation.exec()

  res.json({
    total: results.total?.[0]?.total ?? 0,
    data: results.data.map(bill => (
      {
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
        detailCount: bill.detailCount,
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
    ))
  })
})

route.post('/cancel/total', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  const lottoId = req.body.lotto
  const firstRow = req.body.firstRow ?? 0
  const perPage = req.body.perPage ?? 10
  const username = req.body.username ?? '' as string
  const billNo = req.body.billNo ?? '' as string

  const startDate = new Date(req.body.startDate as string)
  const endDate = new Date(req.body.endDate as string)

  // startDate.setUTCHours
  startDate.setHours(0, 0, 0)
  endDate.setHours(23, 59, 59)

  const periods = await LottoPeriod.find({
    openAt: {
      $gte: startDate,
      $lte: endDate,
    },
    ...(lottoId ? {
      "lottoId": Types.ObjectId.createFromHexString(lottoId),
    } : {}),
  })

  const aggregation = LottoBillSummary.aggregate([
    {
      $match: {
        "lottobills.detail.keep.userId": user._id,
        ...(lottoId ? {
          "lottoId": Types.ObjectId.createFromHexString(lottoId),
        } : {}),
        lottoPeriodId: {
          $in: periods.map(period => period._id)
        }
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
      "lottobills.status": LottoPeriodStatus.CANCELED,
      "lottoBillIdStr": {
        $regex: billNo?.toString().trim() ?? ''
      },
    })
  } else {
    aggregation.match({
      "lottobills.status": LottoPeriodStatus.CANCELED,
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
    detail: "$lottobills.detail"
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
    detailCount: {
      $size: "$detail"
    },
    periodDetail: 1,
    billDetail: {
      $arrayElemAt: ["$lottoBillDetails", 0]
    },
    buyerDetail: {
      $arrayElemAt: ["$buyerDetails", 0]
    },
  })

  if (username?.toString().trim()) {
    aggregation.match({
      'buyerDetail.username': {
        $regex: username?.toString().trim() ?? ''
      },
    })
  }

  aggregation.facet({
    data: [{ $sort: { "createdAt": -1 } }, { $skip: firstRow }, { $limit: perPage }],
    total: [{ $count: "total" }]
  })

  const [results] = await aggregation.exec()

  res.json({
    total: results.total?.[0]?.total ?? 0,
    data: results.data.map(bill => (
      {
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
        detailCount: bill.detailCount,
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
    ))
  })
})

route.post('/detail', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  const billId = req.body.id as string

  const results = await LottoBillSummary.aggregate([
    {
      $unwind: "$lottobills"
    },
    {
      $match: {
        "lottobills.lottoBillId": Types.ObjectId.createFromHexString(billId),
        "lottobills.detail.keep.userId": user._id,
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
      $sort: {
        typeofbet: 1,
        betnumber: 1
      }
    }
  ])

  res.json(results.map(result => ({
    id: result._id,
    typeofbet: result.typeofbet,
    betnumber: result.betnumber,
    price: result.price,
    payRate: result.payRate,
    discount: result.discount,
    refund: result.refund,
    result: result.result,
    remark: result.remark,
  })))
})

type GetBillSummaryOptions = {
  startDate?: Date
  endDate?: Date
  lottos: string[]
  userId: string | Types.ObjectId
  target: string | Types.ObjectId
  open?: boolean
  totalSummary: Summary
  lottoSummaries: SummaryRecord<Summary>
}

async function getBillSummaryNew({ startDate, endDate, lottos, target, userId, open, totalSummary, lottoSummaries }: GetBillSummaryOptions) {
  const lottoIds = lottos.length > 0 ? lottos.map(id => Types.ObjectId.createFromHexString(id)) : []

  const targetUserId = typeof target === 'string' ? Types.ObjectId.createFromHexString(target) : target

  // แก้ไขให้รองรับทั้ง OPEN และ CLOSED status
  const periodStatusFilter = open 
    ? { $in: [LottoPeriodStatus.OPEN, LottoPeriodStatus.CLOSED] }
    : LottoPeriodStatus.CLOSED

  const periods = await LottoPeriod.find({
    ...(open ? {} : {
      openAt: {
        $gte: startDate,
        $lte: endDate,
      },
    }),
    ...(lottoIds.length > 0 ? {
      lottoId: {
        $in: lottoIds,
      }
    } : {}),
    status: periodStatusFilter
  })

  const results = await LottoBillSummary.aggregate<ILottoBillSummaryDoc>([
    {
      $match: {
        lottoPeriodId: {
          $in: periods.map(period => period._id)
        },
        status: periodStatusFilter,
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
        parentReceive,
        parentTotal,
        meSent,
        meDiscount,
        meRefund,
        meReceive,
        meTotal,
        childDetail,
        childSent,
        childDiscount,
        childRefund,
        childReceive,
        childTotal,
        memberTotal,
      } = calculatedResult

      // Summary Parent
      if (parentDetail) {
        summary.parent.keep += 0 // parentSent = 0, ไม่มี bet_keep สำหรับ parent
        summary.parent.discount += parentDiscount
        summary.parent.receive += parentReceive
        summary.parent.refund += parentRefund

        lottoSummary.parent.keep += 0
        lottoSummary.parent.discount += parentDiscount
        lottoSummary.parent.receive += parentReceive
        lottoSummary.parent.refund += parentRefund

        totalSummary.parent.keep += 0
        totalSummary.parent.discount += parentDiscount
        totalSummary.parent.receive += parentReceive
        totalSummary.parent.refund += parentRefund
      }

      // Summary Me
      summary.me.keep += meSent // meSent = meDetail.bet_keep
      summary.me.discount += meDiscount
      summary.me.receive += meReceive
      summary.me.refund += meRefund

      lottoSummary.me.keep += meSent
      lottoSummary.me.discount += meDiscount
      lottoSummary.me.receive += meReceive
      lottoSummary.me.refund += meRefund

      totalSummary.me.keep += meSent
      totalSummary.me.discount += meDiscount
      totalSummary.me.receive += meReceive
      totalSummary.me.refund += meRefund

      // Summary child
      if (childDetail) {
        summary.child.keep += 0 // childSent ไม่ใช่ bet_keep, ไม่มี bet_keep สำหรับ child
        summary.child.discount += childDiscount
        summary.child.receive += childReceive
        summary.child.refund += childRefund

        lottoSummary.child.keep += 0
        lottoSummary.child.discount += childDiscount
        lottoSummary.child.receive += childReceive
        lottoSummary.child.refund += childRefund

        totalSummary.child.keep += 0
        totalSummary.child.discount += childDiscount
        totalSummary.child.receive += childReceive
        totalSummary.child.refund += childRefund
      }

      // Summary Total Net
      summary.total.net += memberTotal
      lottoSummary.total.net += memberTotal
      totalSummary.total.net += memberTotal
    }
  }

  return summary
}

// คำนวณสรุปจาก keep ระดับบิล (schema ใหม่)
export function calculateBillKeep(userId: Types.ObjectId | string, keepArray: ILottoBillSummaryBill['keep']) {
  const meIndex = keepArray.findIndex(keep => keep.userId.toString() === userId.toString())
  if (meIndex === -1) return false

  const parentDetail = keepArray[meIndex - 1]
  const meDetail = keepArray[meIndex]
  const childDetail = keepArray[meIndex + 1]
  const memberDetail = keepArray[keepArray.length - 1]

  // Parent
  const parentSent = 0
  let parentDiscount = 0
  let parentRefund = 0
  let parentReceive = 0
  let parentTotal = 0
  if (parentDetail) {
    for (let i = 0; i < meIndex; i++) {
      const k = keepArray[i]
      parentDiscount += k.bet_discount
      parentRefund += k.bet_refund
    }
    parentReceive = parentDetail.bet_receive
    parentTotal = parentReceive + parentDiscount + parentRefund
  }

  // Me
  const meSent = meDetail.bet_keep
  const meDiscount = meDetail.bet_discount
  const meRefund = meDetail.bet_refund
  const meReceive = meDetail.bet_receive
  const meTotal = meSent + meDetail.bet_discount + meDetail.bet_refund

  // Child
  let childSent = 0
  let childDiscount = 0
  let childRefund = 0
  let childReceive = 0
  let childTotal = 0
  if (childDetail) {
    childReceive = -childDetail.bet_receive
    childSent = childReceive
    childDiscount = -(parentDiscount + meDetail.bet_discount)
    childRefund = -(parentRefund + meDetail.bet_refund)
    childTotal = childSent + childDiscount + childRefund
  }

  // Member
  const memberTotal = -memberDetail.bet_receive + memberDetail.bet_discount + memberDetail.bet_refund

  return {
    parentDetail,
    parentSent,
    parentDiscount,
    parentRefund,
    parentReceive,
    parentTotal,
    meDetail,
    meSent,
    meDiscount,
    meRefund,
    meReceive,
    meTotal,
    childDetail,
    childSent,
    childDiscount,
    childRefund,
    childReceive,
    childTotal,
    memberDetail,
    memberTotal,
  }
}

export function calculateBillDetail(userId: Types.ObjectId | string, detail: ILottoBillSummaryBillDetail) {
  const meIndex = detail.keep.findIndex(keep => keep.userId.toString() === userId.toString())
  if (meIndex === -1) return false

  const parentDetail = detail.keep[meIndex - 1]
  const meDetail = detail.keep[meIndex]
  const childDetail = detail.keep[meIndex + 1]
  const memberDetail = detail.keep[detail.keep.length - 1]

  // Calculate Parent
  const parentSent = 0
  let parentDiscount = 0
  let parentRefund = 0
  let parentTotal = 0
  if (parentDetail) {
    for (let i = 0; i < meIndex; i++) {
      const parentDetail = detail.keep[i]
      parentDiscount += parentDetail.bet_discount
      parentRefund += parentDetail.bet_refund
    }
    parentTotal = parentDetail.bet_receive + parentDiscount + parentRefund
  }

  // Calculate Me
  const meSent = meDetail.bet_keep
  const meDiscount = meDetail.bet_discount
  const meRefund = meDetail.bet_receive
  const meTotal = meSent + meDetail.bet_discount + meDetail.bet_refund

  // Calculate Child
  let childSent = 0
  let childDiscount = 0
  let childRefund = 0
  let childTotal = 0
  if (childDetail) {
    childSent = -childDetail.bet_receive
    childDiscount = -(parentDiscount + meDetail.bet_discount)
    childRefund = -(parentRefund + meDetail.bet_refund)
    childTotal = childSent + childDiscount + childRefund
  }

  // Calculate Member
  const memberTotal = -memberDetail.bet_receive + memberDetail.bet_discount + memberDetail.bet_refund

  return {
    parentDetail,
    parentSent,
    parentDiscount,
    parentRefund,
    parentTotal,
    meDetail,
    meSent,
    meDiscount,
    meRefund,
    meTotal,
    childDetail,
    childSent,
    childDiscount,
    childRefund,
    childTotal,
    memberDetail,
    memberTotal,
  }
}

export async function makeLottoSummary(lottoSummaries: SummaryRecord<Summary>) {
  const results = await Promise.all(Object.keys(lottoSummaries).map(lottoId => {
    const summary = lottoSummaries[lottoId]

    return Lotto.findById(lottoId).then(lotto => lotto ? ({
      product: serializeLotto(lotto),
      ...summary,
    }) : undefined)
  }))

  return results.filter(v => typeof v !== 'undefined')
}

export function getSummaryById<T>(summaries: Record<string, T>, id: string): T {
  if (id in summaries) return summaries[id]
  const summary = {
    child: {
      keep: 0,
      discount: 0,
      receive: 0,
      refund: 0,
    },
    parent: {
      keep: 0,
      discount: 0,
      receive: 0,
      refund: 0,
    },
    me: {
      keep: 0,
      discount: 0,
      receive: 0,
      refund: 0,
    },
    total: {
      collect: 0,
      net: 0,
    }
  } as T
  summaries[id] = summary
  return summary
}

export function generateSummary(): Summary {
  return {
    child: {
      keep: 0,
      discount: 0,
      receive: 0,
      refund: 0,
    },
    parent: {
      keep: 0,
      discount: 0,
      receive: 0,
      refund: 0,
    },
    me: {
      keep: 0,
      discount: 0,
      receive: 0,
      refund: 0,
    },
    total: {
      collect: 0,
      net: 0,
    }
  }
}

export default route
