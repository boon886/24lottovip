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
  let childs = req.body.childs ?? [] as string[]
  const userId = req.body.userId ?? '' as string

  // ถ้า childs เป็น array ว่าง ให้ค้นหา childs อัตโนมัติจาก userId
  if (childs.length === 0 && userId) {
    // ค้นหา agents และ members ที่มี parent = userId
    const [agents, members] = await Promise.all([
      User.find({
        type: UserType.AGENT,
        parent: Types.ObjectId.createFromHexString(userId)
      }),
      User.find({
        type: UserType.MEMBER,
        parent: Types.ObjectId.createFromHexString(userId)
      })
    ])

    // รวม agents และ members เป็น childs
    const allChilds = [...agents, ...members]
    childs = allChilds.map(child => child._id.toString())
  }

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

  // ค้นหา lotto_bills จาก periods และ memberIds
  const periodIds = periods.map(period => period._id)
  
  // ค้นหา lotto_billsumaries จาก periodIds
  const lottoBillSummaries = await LottoBillSummary.find({
    lottoPeriodId: { $in: periodIds }
  })

  // ฟังก์ชันคำนวณ downline, me, upline จาก keep array
  type CalculateResult = {
    downline: {
      bet_receive: number
      bet_discount: number
      bet_refund: number
      bet_total: number
    }
    me: {
      bet_keep: number
      bet_discount: number
      bet_refund: number
      bet_total: number
    }
    upline: {
      bet_keep: number
      bet_discount: number
      bet_refund: number
      bet_total: number
    }
  }

  function calculateFromKeep(keepArray: ILottoBillSummaryBill['keep'], targetUserId: string): CalculateResult {
    console.log(`\n🔍182. [calculateFromKeep] ===== เริ่มคำนวณสำหรับ userId: ${targetUserId} =====`)
    
    // ตรวจสอบว่า keepArray มีข้อมูลหรือไม่
    if (!keepArray || keepArray.length === 0) {
      console.log(`⚠️ 183.[calculateFromKeep] KeepArray is empty for userId: ${targetUserId}`)
      return {
        downline: { bet_receive: 0, bet_discount: 0, bet_refund: 0, bet_total: 0 },
        me: { bet_keep: 0, bet_discount: 0, bet_refund: 0, bet_total: 0 },
        upline: { bet_keep: 0, bet_discount: 0, bet_refund: 0, bet_total: 0 }
      }
    }
    
    console.log(`🔍 194.[calculateFromKeep] KeepArray info:`, {
      keepCount: keepArray.length,
      keepUserIds: keepArray.map(k => k.userId?.toString()),
      keepOrders: keepArray.map(k => k.order),
      keepDetails: keepArray.map(k => ({
        userId: k.userId?.toString(),
        order: k.order,
        bet_keep: k.bet_keep,
        bet_receive: k.bet_receive,
        bet_discount: k.bet_discount,
        bet_refund: k.bet_refund
      }))
    })
    
    // หา me จาก keep array
    const meKeep = keepArray.find(keep => keep.userId?.toString() === targetUserId)
    
    // ถ้าไม่พบ me ให้คืนค่า 0 ทั้งหมด
    if (!meKeep) {
      console.log(`⚠️ 213.[calculateFromKeep] UserId ${targetUserId} not found in keep array`)
      return {
        downline: { bet_receive: 0, bet_discount: 0, bet_refund: 0, bet_total: 0 },
        me: { bet_keep: 0, bet_discount: 0, bet_refund: 0, bet_total: 0 },
        upline: { bet_keep: 0, bet_discount: 0, bet_refund: 0, bet_total: 0 }
      }
    }

    console.log(`✅ 221.[calculateFromKeep] Found me for userId ${targetUserId}:`, {
      userId: meKeep.userId?.toString(),
      order: meKeep.order,
      bet_keep: meKeep.bet_keep,
      bet_receive: meKeep.bet_receive,
      bet_discount: meKeep.bet_discount,
      bet_refund: meKeep.bet_refund
    })

    const meOrder = meKeep.order

    // หา downline (order = me.order - 1) - ตามที่กำหนดไว้
    const downlineKeep = keepArray.find(keep => keep.order === meOrder - 1)
    
    console.log(`🔍 235.[calculateFromKeep] Looking for downline with order ${meOrder - 1} (me.order = ${meOrder}):`, downlineKeep ? {
      userId: downlineKeep.userId?.toString(),
      order: downlineKeep.order,
      bet_receive: downlineKeep.bet_receive,
      bet_discount: downlineKeep.bet_discount,
      bet_refund: downlineKeep.bet_refund
    } : 'not found')
    
    // คำนวณ downline
    let downline = {
      bet_receive: 0,
      bet_discount: 0,
      bet_refund: 0,
      bet_total: 0
    }
    
    if (downlineKeep) {
      downline.bet_receive = -downlineKeep.bet_receive
      downline.bet_discount = downlineKeep.bet_discount
      downline.bet_refund = downlineKeep.bet_refund
      downline.bet_total = downline.bet_receive + (downline.bet_discount + downline.bet_refund)
      console.log(`✅ 256.[calculateFromKeep] Calculated downline:`, downline)
    } else {
      console.log(`⚠️ 258.[calculateFromKeep] No downline found for order ${meOrder - 1}`)
    }

    // คำนวณ me
    const me = {
      bet_keep: meKeep.bet_keep,
      bet_discount: meKeep.bet_discount,
      bet_refund: meKeep.bet_refund,
      bet_total: meKeep.bet_keep + (meKeep.bet_discount + meKeep.bet_refund)
    }
    
    console.log(`✅ 269.[calculateFromKeep] Calculated me:`, me)

    // หา upline (order > me.order)
    const uplineKeeps = keepArray.filter(keep => keep.order > meOrder)
    
    console.log(`🔍 274.[calculateFromKeep] Found ${uplineKeeps.length} upline entries (order > ${meOrder}):`, uplineKeeps.map(k => ({
      userId: k.userId?.toString(),
      order: k.order,
      bet_keep: k.bet_keep,
      bet_discount: k.bet_discount,
      bet_refund: k.bet_refund
    })))
    
    // คำนวณ upline (รวมทุกคน)
    let upline = {
      bet_keep: 0,
      bet_discount: 0,
      bet_refund: 0,
      bet_total: 0
    }
    
    for (const uplineKeep of uplineKeeps) {
      upline.bet_keep += uplineKeep.bet_keep
      upline.bet_discount += uplineKeep.bet_discount
      upline.bet_refund += uplineKeep.bet_refund
    }
    
    upline.bet_total = upline.bet_keep + (upline.bet_discount + upline.bet_refund)
    
    console.log(`✅ 298.[calculateFromKeep] Calculated upline:`, upline)
    console.log(`🔍 299.[calculateFromKeep] Final result for userId ${targetUserId}:`, {
      downline,
      me,
      upline
    })

    return { downline, me, upline }
  }

  // ครั้งที่ 1: ประมวลผลจาก childs
  // byChilds: คำนวณจากมุมมองของ userId (parent) แต่กรองเฉพาะ bill ที่มี childId อยู่ใน keep array
  console.log('🔍 309.[byChilds] ===== เริ่มประมวลผล byChilds =====')
  console.log('🔍 310.[byChilds] จำนวน childs:', childs.length)
  console.log('🔍 311.[byChilds] Childs IDs:', childs)
  console.log('🔍 312.[byChilds] จำนวน lottoBillSummaries:', lottoBillSummaries.length)
  console.log('🔍 313.[byChilds] UserId (me):', userId)
  
  const byChilds: Array<{
    childId: string
    downline: CalculateResult['downline']
    me: CalculateResult['me']
    upline: CalculateResult['upline']
  }> = []

  for (const childId of childs) {
    let childResult = {
      downline: { bet_receive: 0, bet_discount: 0, bet_refund: 0, bet_total: 0 },
      me: { bet_keep: 0, bet_discount: 0, bet_refund: 0, bet_total: 0 },
      upline: { bet_keep: 0, bet_discount: 0, bet_refund: 0, bet_total: 0 }
    }
    
    let billsChecked = 0
    let billsWithChild = 0
    let billsWithUserId = 0
    
    for (const summary of lottoBillSummaries) {
      // วนลูป lottobills
      for (const bill of summary.lottobills) {
        billsChecked++
        
        // ตรวจสอบว่า keep array มี childId อยู่หรือไม่ (กรองเฉพาะ bill ที่มี childId)
        const keepUserIds = bill.keep?.map(k => k.userId?.toString()) || []
        const hasChild = keepUserIds.includes(childId)
        const hasUserId = keepUserIds.includes(userId)
        
        // กรองเฉพาะ bill ที่มี childId อยู่ใน keep array
        if (hasChild) {
          billsWithChild++
          
          // ตรวจสอบว่ามี userId (parent) อยู่ใน keep array หรือไม่
          if (hasUserId) {
            billsWithUserId++
            
            // แสดง log เฉพาะเมื่อพบ childId ครั้งแรก
            if (billsWithChild === 1) {
              console.log(`345. [byChilds] ===== เริ่มประมวลผล childId: ${childId} =====`)
              console.log(`🔍 346.[byChilds] คำนวณจากมุมมองของ userId: ${userId} (parent)`)
            }
            
            console.log(`✅ 348.[byChilds] พบ childId ${childId} และ userId ${userId} ใน bill: ${bill.lottoBillId?.toString()}`)
            console.log(`🔍 349.[byChilds] Keep array info:`, {
              keepCount: bill.keep?.length || 0,
              keepUserIds: keepUserIds,
              keepOrders: bill.keep?.map(k => k.order) || [],
              keepDetails: bill.keep?.map(k => ({
                userId: k.userId?.toString(),
                order: k.order,
                bet_keep: k.bet_keep,
                bet_receive: k.bet_receive,
                bet_discount: k.bet_discount,
                bet_refund: k.bet_refund
              })) || []
            })
            
            // ใช้ calculateFromKeep จากมุมมองของ userId (parent) ไม่ใช่ childId
            const result = calculateFromKeep(bill.keep, userId)
            
            console.log(`🔍 365.[byChilds] ผลลัพธ์จาก calculateFromKeep สำหรับ userId ${userId} (parent) ใน bill ${bill.lottoBillId?.toString()}:`, {
              downline: result.downline,
              me: result.me,
              upline: result.upline
            })
            
            // รวมผลลัพธ์
            const beforeDownline = { ...childResult.downline }
            const beforeMe = { ...childResult.me }
            const beforeUpline = { ...childResult.upline }
            
            childResult.downline.bet_receive += result.downline.bet_receive
            childResult.downline.bet_discount += result.downline.bet_discount
            childResult.downline.bet_refund += result.downline.bet_refund
            childResult.downline.bet_total += result.downline.bet_total
            
            childResult.me.bet_keep += result.me.bet_keep
            childResult.me.bet_discount += result.me.bet_discount
            childResult.me.bet_refund += result.me.bet_refund
            childResult.me.bet_total += result.me.bet_total
            
            childResult.upline.bet_keep += result.upline.bet_keep
            childResult.upline.bet_discount += result.upline.bet_discount
            childResult.upline.bet_refund += result.upline.bet_refund
            childResult.upline.bet_total += result.upline.bet_total
            
            console.log(`🔍 391.[byChilds] ผลรวมหลังเพิ่ม bill ${bill.lottoBillId?.toString()}:`, {
              downline: {
                before: beforeDownline,
                added: result.downline,
                after: childResult.downline
              },
              me: {
                before: beforeMe,
                added: result.me,
                after: childResult.me
              },
              upline: {
                before: beforeUpline,
                added: result.upline,
                after: childResult.upline
              }
            })
          } else {
            console.log(`⚠️ 347.[byChilds] พบ childId ${childId} แต่ไม่พบ userId ${userId} ใน bill: ${bill.lottoBillId?.toString()}`)
          }
        }
      }
    }

    // ตรวจสอบว่ามีข้อมูลหรือไม่
    const hasData = 
      childResult.me.bet_keep !== 0 ||
      childResult.me.bet_discount !== 0 ||
      childResult.me.bet_refund !== 0 ||
      childResult.me.bet_total !== 0 ||
      childResult.downline.bet_receive !== 0 ||
      childResult.downline.bet_discount !== 0 ||
      childResult.downline.bet_refund !== 0 ||
      childResult.downline.bet_total !== 0 ||
      childResult.upline.bet_keep !== 0 ||
      childResult.upline.bet_discount !== 0 ||
      childResult.upline.bet_refund !== 0 ||
      childResult.upline.bet_total !== 0

    // แสดง log เฉพาะเมื่อมีข้อมูล
    if (hasData) {
      console.log(`\n🔍 429.[byChilds] สรุปการประมวลผล childId ${childId}:`, {
        billsChecked,
        billsWithChild,
        billsWithUserId,
        finalResult: childResult
      })
      console.log(`✅ 434.[byChilds] เพิ่ม childId ${childId} เข้าไปใน byChilds`)
      
      // เพิ่ม child เข้าไปใน byChilds เฉพาะที่มีข้อมูลเท่านั้น
      byChilds.push({
        childId,
        ...childResult
      })
    }
  }
  
  console.log(`\n🔍 444.[byChilds] ===== สรุปผลลัพธ์ byChilds =====`)
  console.log(`🔍 445.[byChilds] จำนวน byChilds: ${byChilds.length}`)
  console.log(`🔍 446.[byChilds] byChilds details:`, JSON.stringify(byChilds, null, 2))

  // ครั้งที่ 2: ประมวลผลจาก lottos
  const byLottos: Array<{
    lottoId: string
    downline: CalculateResult['downline']
    me: CalculateResult['me']
    upline: CalculateResult['upline']
  }> = []

  // ถ้าไม่มี lottos ส่งมา ให้ประมวลผลจาก summaries ทั้งหมด
  const lottosToProcess = lottos.length > 0 
    ? lottos 
    : [...new Set(lottoBillSummaries.map(s => s.lottoId?.toString()).filter(Boolean))]

  for (const lottoId of lottosToProcess) {
    let lottoResult = {
      downline: { bet_receive: 0, bet_discount: 0, bet_refund: 0, bet_total: 0 },
      me: { bet_keep: 0, bet_discount: 0, bet_refund: 0, bet_total: 0 },
      upline: { bet_keep: 0, bet_discount: 0, bet_refund: 0, bet_total: 0 }
    }

    // กรอง lottoBillSummaries ที่ lottoId ตรงกัน
    const filteredSummaries = lottoBillSummaries.filter(
      summary => summary.lottoId?.toString() === lottoId
    )

    // รวมผลลัพธ์จาก childs ทุกคนเป็น downline (ถ้ามี childs)
    let downlineFromChilds = {
      bet_receive: 0,
      bet_discount: 0,
      bet_refund: 0,
      bet_total: 0
    }
    
    for (const childResult of byChilds) {
      downlineFromChilds.bet_receive += childResult.downline.bet_receive
      downlineFromChilds.bet_discount += childResult.downline.bet_discount
      downlineFromChilds.bet_refund += childResult.downline.bet_refund
      downlineFromChilds.bet_total += childResult.downline.bet_total
    }
    
    // เพิ่ม downline จาก childs เข้าไปก่อน (จะถูกเพิ่มจาก keep array อีกทีในลูปด้านล่าง)
    lottoResult.downline.bet_receive += downlineFromChilds.bet_receive
    lottoResult.downline.bet_discount += downlineFromChilds.bet_discount
    lottoResult.downline.bet_refund += downlineFromChilds.bet_refund
    lottoResult.downline.bet_total += downlineFromChilds.bet_total

    for (const summary of filteredSummaries) {
      // วนลูป lottobills
      for (const bill of summary.lottobills) {
        const result = calculateFromKeep(bill.keep, userId)
        
        // รวมผลลัพธ์ downline, me และ upline
        // downline รวมจาก childs (ถ้ามี) และจาก keep array โดยตรง (order = me.order - 1)
        lottoResult.downline.bet_receive += result.downline.bet_receive
        lottoResult.downline.bet_discount += result.downline.bet_discount
        lottoResult.downline.bet_refund += result.downline.bet_refund
        lottoResult.downline.bet_total += result.downline.bet_total
        
        lottoResult.me.bet_keep += result.me.bet_keep
        lottoResult.me.bet_discount += result.me.bet_discount
        lottoResult.me.bet_refund += result.me.bet_refund
        lottoResult.me.bet_total += result.me.bet_total
        
        lottoResult.upline.bet_keep += result.upline.bet_keep
        lottoResult.upline.bet_discount += result.upline.bet_discount
        lottoResult.upline.bet_refund += result.upline.bet_refund
        lottoResult.upline.bet_total += result.upline.bet_total
      }
    }

    // ตรวจสอบว่ามีข้อมูลหรือไม่
    const hasData = 
      lottoResult.me.bet_keep !== 0 ||
      lottoResult.me.bet_discount !== 0 ||
      lottoResult.me.bet_refund !== 0 ||
      lottoResult.me.bet_total !== 0 ||
      lottoResult.downline.bet_receive !== 0 ||
      lottoResult.downline.bet_discount !== 0 ||
      lottoResult.downline.bet_refund !== 0 ||
      lottoResult.downline.bet_total !== 0 ||
      lottoResult.upline.bet_keep !== 0 ||
      lottoResult.upline.bet_discount !== 0 ||
      lottoResult.upline.bet_refund !== 0 ||
      lottoResult.upline.bet_total !== 0

    // เพิ่ม lotto เข้าไปใน byLottos เฉพาะที่มีข้อมูลเท่านั้น
    if (hasData) {
      byLottos.push({
        lottoId: lottoId || 'all',
        ...lottoResult
      })
    }
  }

  res.json({
    byChilds,
    byLottos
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
