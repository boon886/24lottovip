import { Router } from 'express'
import authMiddleware from '../../middleware/auth'
import { getUser, IUserDoc, serializeLineOaConfig, serializeLineOaConfigs, serializeBankAccount, serializeBankAccounts } from '../../models/user'
import { Bank, serializeBanks } from '../../models/bank'
import { Types } from 'mongoose'

const route = Router()

// GET /api/line-oa/configs - ดึงข้อมูล LINE OA configs ทั้งหมดของ user
route.get('/configs', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  try {
    const configs = Array.isArray(user.lineOaConfigs) 
      ? serializeLineOaConfigs(user.lineOaConfigs as any[]) 
      : []
    
    res.json(configs).end()
  } catch (err) {
    console.error('Error fetching LINE OA configs:', err)
    res.status(500).json({ error: 'Internal server error' }).end()
  }
})

// POST /api/line-oa/configs - เพิ่ม LINE OA config ใหม่
route.post('/configs', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  const { channelAccessToken, channelSecret, channelId, liffId, webhookUrl } = req.body

  // Validate required fields
  if (!channelAccessToken || !channelSecret || !channelId) {
    return res.status(400).json({ 
      error: 'Missing required fields: channelAccessToken, channelSecret, channelId' 
    }).end()
  }

  try {
    if (!user.lineOaConfigs) {
      user.lineOaConfigs = []
    }
    
    user.lineOaConfigs.push({
      channelAccessToken,
      channelSecret,
      channelId,
      liffId: liffId || '',
      webhookUrl: webhookUrl || '',
    } as any)

    await user.save()

    const configs = Array.isArray(user.lineOaConfigs) 
      ? serializeLineOaConfigs(user.lineOaConfigs as any[]) 
      : []
    
    res.json(configs).end()
  } catch (err) {
    console.error('Error saving LINE OA config:', err)
    res.status(500).json({ error: 'Internal server error' }).end()
  }
})

// PUT /api/line-oa/configs/:id - อัปเดต LINE OA config
route.put('/configs/:id', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  const { id } = req.params
  const { channelAccessToken, channelSecret, channelId, liffId, webhookUrl } = req.body

  // Validate required fields
  if (!channelAccessToken || !channelSecret || !channelId) {
    return res.status(400).json({ 
      error: 'Missing required fields: channelAccessToken, channelSecret, channelId' 
    }).end()
  }

  try {
    if (!user.lineOaConfigs || !Array.isArray(user.lineOaConfigs)) {
      return res.status(404).json({ error: 'LINE OA config not found' }).end()
    }

    const configIndex = user.lineOaConfigs.findIndex(
      (config: any) => config._id?.toString() === id
    )

    if (configIndex === -1) {
      return res.status(404).json({ error: 'LINE OA config not found' }).end()
    }

    user.lineOaConfigs[configIndex] = {
      ...user.lineOaConfigs[configIndex],
      channelAccessToken,
      channelSecret,
      channelId,
      liffId: liffId || '',
      webhookUrl: webhookUrl || '',
    } as any

    await user.save()

    const configs = serializeLineOaConfigs(user.lineOaConfigs as any[])
    res.json(configs).end()
  } catch (err) {
    console.error('Error updating LINE OA config:', err)
    res.status(500).json({ error: 'Internal server error' }).end()
  }
})

// DELETE /api/line-oa/configs/:id - ลบ LINE OA config
route.delete('/configs/:id', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  const { id } = req.params

  try {
    if (!user.lineOaConfigs || !Array.isArray(user.lineOaConfigs)) {
      return res.status(404).json({ error: 'LINE OA config not found' }).end()
    }

    const configIndex = user.lineOaConfigs.findIndex(
      (config: any) => config._id?.toString() === id
    )

    if (configIndex === -1) {
      return res.status(404).json({ error: 'LINE OA config not found' }).end()
    }

    user.lineOaConfigs.splice(configIndex, 1)
    await user.save()

    const configs = serializeLineOaConfigs(user.lineOaConfigs as any[])
    res.json(configs).end()
  } catch (err) {
    console.error('Error deleting LINE OA config:', err)
    res.status(500).json({ error: 'Internal server error' }).end()
  }
})

// GET /api/line-oa/banks - ดึงข้อมูล banks ทั้งหมด
route.get('/banks', authMiddleware, async (req, res) => {
  try {
    const banks = await Bank.find().sort({ nameTh: 1 })
    res.json(serializeBanks(banks)).end()
  } catch (err) {
    console.error('Error fetching banks:', err)
    res.status(500).json({ error: 'Internal server error' }).end()
  }
})

// GET /api/line-oa/bank-accounts - ดึงข้อมูล bank accounts ทั้งหมดของ user
route.get('/bank-accounts', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  try {
    const accounts = Array.isArray(user.bankAccounts) 
      ? await serializeBankAccounts(user.bankAccounts as any[]) 
      : []
    
    res.json(accounts).end()
  } catch (err) {
    console.error('Error fetching bank accounts:', err)
    res.status(500).json({ error: 'Internal server error' }).end()
  }
})

// POST /api/line-oa/bank-accounts - เพิ่ม bank account ใหม่
route.post('/bank-accounts', authMiddleware, async (req, res) => {
  try {
    const user = await getUser(req.session.user as IUserDoc)

    const { bankCode, accountNumber, accountNameTh, accountNameEn, default: isDefault } = req.body

    // Validate required fields
    if (!bankCode || !accountNumber || !accountNameTh || !accountNameEn) {
      return res.status(400).json({ 
        error: 'Missing required fields: bankCode, accountNumber, accountNameTh, accountNameEn' 
      }).end()
    }

    // Validate bank code exists (optional - if Bank model is not available, skip validation)
    try {
      const bank = await Bank.findOne({ code: bankCode }).lean()
      if (!bank) {
        console.warn(`Bank code not found: ${bankCode}, but continuing anyway`)
        // Don't fail if bank code doesn't exist - just log a warning
        // This allows the system to work even if banks collection is empty
      }
    } catch (bankErr: any) {
      console.error('Error validating bank code (continuing anyway):', bankErr.message || bankErr)
      // Don't fail the request if Bank model has issues
    }

    // If setting as default, unset other default accounts
    if (isDefault === true) {
      if (user.bankAccounts && Array.isArray(user.bankAccounts)) {
        user.bankAccounts.forEach((acc: any) => {
          if (acc.default) {
            acc.default = false
            acc.updatedAt = new Date()
            acc.updatedBy = user._id
          }
        })
      }
    }

    if (!user.bankAccounts) {
      user.bankAccounts = []
    }
    
    user.bankAccounts.push({
      bankCode,
      accountNumber,
      accountNameTh,
      accountNameEn,
      default: isDefault === true,
      createdAt: new Date(),
      updatedAt: new Date(),
      updatedBy: user._id,
    } as any)

    await user.save()

    const accounts = Array.isArray(user.bankAccounts) 
      ? await serializeBankAccounts(user.bankAccounts as any[]) 
      : []
    
    res.json(accounts).end()
  } catch (err: any) {
    console.error('Error saving bank account:', err)
    res.status(500).json({ 
      error: 'Internal server error: ' + (err.message || 'Unknown error')
    }).end()
  }
})

// PUT /api/line-oa/bank-accounts/:id - อัปเดต bank account
route.put('/bank-accounts/:id', authMiddleware, async (req, res) => {
  try {
    const user = await getUser(req.session.user as IUserDoc)

    const { id } = req.params
    const { bankCode, accountNumber, accountNameTh, accountNameEn, default: isDefault } = req.body

    // Validate required fields
    if (!bankCode || !accountNumber || !accountNameTh || !accountNameEn) {
      return res.status(400).json({ 
        error: 'Missing required fields: bankCode, accountNumber, accountNameTh, accountNameEn' 
      }).end()
    }

    // Validate bank code exists (optional - if Bank model is not available, skip validation)
    try {
      const bank = await Bank.findOne({ code: bankCode }).lean()
      if (!bank) {
        console.warn(`Bank code not found: ${bankCode}, but continuing anyway`)
        // Don't fail if bank code doesn't exist - just log a warning
        // This allows the system to work even if banks collection is empty
      }
    } catch (bankErr: any) {
      console.error('Error validating bank code (continuing anyway):', bankErr.message || bankErr)
      // Don't fail the request if Bank model has issues
    }

    if (!user.bankAccounts || !Array.isArray(user.bankAccounts)) {
      console.error('Bank accounts not found or not an array:', user.bankAccounts)
      return res.status(404).json({ error: 'Bank account not found' }).end()
    }

    // Try multiple ways to find the account
    // Normalize the search ID - handle both ObjectId and string formats
    const searchId = id.trim()
    let accountIndex = -1
    
    try {
      // Try to find using ObjectId comparison
      const searchObjectId = Types.ObjectId.createFromHexString(searchId)
      accountIndex = user.bankAccounts.findIndex(
        (account: any) => {
          if (!account || !account._id) return false
          // Compare ObjectId directly
          if (account._id.equals && account._id.equals(searchObjectId)) return true
          // Compare as strings
          if (account._id.toString() === searchId) return true
          return false
        }
      )
    } catch (err) {
      // If ObjectId creation fails, try string comparison
      console.warn('Failed to create ObjectId from:', searchId, err)
    }
    
    // If still not found, try string comparison
    if (accountIndex === -1) {
      accountIndex = user.bankAccounts.findIndex(
        (account: any) => {
          if (!account) return false
          // Try _id as string
          if (account._id && String(account._id) === searchId) return true
          // Try id field if exists
          if (account.id && String(account.id) === searchId) return true
          return false
        }
      )
    }

    // If still not found, log for debugging
    if (accountIndex === -1) {
      console.error('Account not found. ID:', id)
      console.error('Available account IDs:', user.bankAccounts.map((acc: any, idx: number) => ({
        index: idx,
        _id: acc._id?.toString(),
        _idType: typeof acc._id,
        id: acc.id,
        bankCode: acc.bankCode,
        accountNumber: acc.accountNumber
      })))
      return res.status(404).json({ error: 'Bank account not found' }).end()
    }

    // If setting as default, unset other default accounts
    if (isDefault === true) {
      user.bankAccounts.forEach((acc: any, idx: number) => {
        if (idx !== accountIndex && acc.default) {
          acc.default = false
          acc.updatedAt = new Date()
          acc.updatedBy = user._id
        }
      })
    }

    const existingAccount = user.bankAccounts[accountIndex]
    user.bankAccounts[accountIndex] = {
      ...existingAccount,
      bankCode,
      accountNumber,
      accountNameTh,
      accountNameEn,
      default: isDefault === true,
      updatedAt: new Date(),
      updatedBy: user._id,
    } as any

    await user.save()

    const accounts = await serializeBankAccounts(user.bankAccounts as any[])
    res.json(accounts).end()
  } catch (err: any) {
    console.error('Error updating bank account:', err)
    res.status(500).json({ 
      error: 'Internal server error: ' + (err.message || 'Unknown error')
    }).end()
  }
})

// DELETE /api/line-oa/bank-accounts/:id - ลบ bank account
route.delete('/bank-accounts/:id', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)

  const { id } = req.params

  try {
    if (!user.bankAccounts || !Array.isArray(user.bankAccounts)) {
      return res.status(404).json({ error: 'Bank account not found' }).end()
    }

    const accountIndex = user.bankAccounts.findIndex(
      (account: any) => account._id?.toString() === id
    )

    if (accountIndex === -1) {
      return res.status(404).json({ error: 'Bank account not found' }).end()
    }

    user.bankAccounts.splice(accountIndex, 1)
    await user.save()

    const accounts = await serializeBankAccounts(user.bankAccounts as any[])
    res.json(accounts).end()
  } catch (err) {
    console.error('Error deleting bank account:', err)
    res.status(500).json({ error: 'Internal server error' }).end()
  }
})

export default route
