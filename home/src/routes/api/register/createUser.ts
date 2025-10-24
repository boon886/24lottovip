import { Router } from "express"
import { registerCreateUserSchema } from "../../../schema"
import { hashSync } from "bcrypt"
import { getDBCollection } from "../../../modules/database"
import { ObjectId } from "mongodb"

const router = Router()

router.post("/", async (req, res) => {
  const { phoneNumber, password, customerBankAccount } = await registerCreateUserSchema.parseAsync(req.body)

  if (!req.session || !req.session.register) {
    res.status(400).json({
      message: "Invalid session",
    })
    return
  }

  const register = req.session.register
  if (!register.verified || register.phoneNumber !== phoneNumber) {
    res.status(400).json({
      message: "Invalid phone number or not verified",
    })
    return
  }

  const col = await getDBCollection(req.app.locals.database, "users")
  const parentId = new ObjectId("6819cef9729263cda9d39887")
  
  // ค้นหาข้อมูล parent user เพื่อคัดลอก payRates
  const parentUser = await col.findOne({ _id: parentId })
  if (!parentUser) {
    res.status(500).json({
      message: "Parent user not found",
    })
    return
  }
  
  const newDoc = await col.insertOne({
    parent: parentId,
    username: phoneNumber,
    password: hashSync(password, 10),
    name: phoneNumber,
    phoneNumber,
    status: "normal",
    usedCredit: 0,
    remainCredit: 0,
    totalCredit: 0,
    role: null,
    type: "member",
    bankAccount: {
      bankName: customerBankAccount.bank,
      accountName: customerBankAccount.name,
      accountNumber: customerBankAccount.number,
    },
    payRates: parentUser.payRates || [],
    shareRates: (parentUser.shareRates || []).map(parentShareRate => ({
      lottoId: parentShareRate.lottoId,
      enabled: true,
      receive_rate: parentShareRate.downline_rate || 0,
      keep_rate: parentShareRate.downline_rate || 0,
      parent_keep_rate: 0,
      downline_rate: 0
    })),
    assistantPermission: {
      bet: {
        view: false,
        edit: false,
      },
      user: {
        view: false,
        edit: false,
      },
      winlose: {
        view: false,
        edit: false,
      },
      finance: {
        view: false,
        edit: false,
      },
    },
    enableLottos: [],
    minMaxRates: [],
    txConfig: {
      rule: 1,
      amountPerDay: 1,
      mon: true,
      tue: true,
      wed: true,
      thu: true,
      fri: true,
      sat: true,
      sun: true,
    },
    createdBy: parentId,
    updatedBy: null,
    updatedAt: new Date(),
    createdAt: new Date(),
    lastLogin: null,
  })

  const query = await col.findOne({
    _id: newDoc.insertedId,
  })

  req.session.regenerate(() => {
    req.session.user = {
      ...query,
      id: query?._id,
    }

    res.json({
      message: "Register success",
    })
  })
})

export default router
