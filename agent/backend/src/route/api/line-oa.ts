import { Router } from 'express'
import authMiddleware from '../../middleware/auth'
import { getUser, IUserDoc } from '../../models/user'
import LineOaConfig, { serializeLineOaConfig } from '../../models/lineOaConfig'
import Role, { RoleType } from '../../models/role'

const route = Router()

// GET /api/line-oa/config - ดึงข้อมูล configuration
route.get('/config', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const role = await Role.findById(user?.role)
  
  // อนุญาตเฉพาะ ADMIN เท่านั้น
  if (!role || role.type !== RoleType.ADMIN) {
    return res.status(403).json({ error: 'Forbidden: Admin access required' }).end()
  }

  try {
    // หา config ที่มีอยู่ (ควรมีแค่ 1 document)
    const config = await LineOaConfig.findOne().exec()
    
    if (!config) {
      return res.status(404).json({ error: 'Configuration not found' }).end()
    }

    res.json(serializeLineOaConfig(config)).end()
  } catch (err) {
    console.error('Error fetching LINE OA config:', err)
    res.status(500).json({ error: 'Internal server error' }).end()
  }
})

// POST /api/line-oa/config - บันทึกหรืออัปเดต configuration
route.post('/config', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const role = await Role.findById(user?.role)
  
  // อนุญาตเฉพาะ ADMIN เท่านั้น
  if (!role || role.type !== RoleType.ADMIN) {
    return res.status(403).json({ error: 'Forbidden: Admin access required' }).end()
  }

  const { channelAccessToken, channelSecret, channelId, liffId, webhookUrl } = req.body

  // Validate required fields
  if (!channelAccessToken || !channelSecret || !channelId) {
    return res.status(400).json({ 
      error: 'Missing required fields: channelAccessToken, channelSecret, channelId' 
    }).end()
  }

  try {
    // หา config ที่มีอยู่
    let config = await LineOaConfig.findOne().exec()
    
    if (config) {
      // อัปเดต config ที่มีอยู่
      config.channelAccessToken = channelAccessToken
      config.channelSecret = channelSecret
      config.channelId = channelId
      config.liffId = liffId || ''
      config.webhookUrl = webhookUrl || ''
      config.updatedBy = user.username
      await config.save()
    } else {
      // สร้าง config ใหม่
      config = await LineOaConfig.create({
        channelAccessToken,
        channelSecret,
        channelId,
        liffId: liffId || '',
        webhookUrl: webhookUrl || '',
        updatedBy: user.username,
      })
    }

    res.json(serializeLineOaConfig(config)).end()
  } catch (err) {
    console.error('Error saving LINE OA config:', err)
    res.status(500).json({ error: 'Internal server error' }).end()
  }
})

// GET /api/line-oa/bank-config - ดึงข้อมูล bank configuration
route.get('/bank-config', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const role = await Role.findById(user?.role)
  
  // อนุญาตเฉพาะ ADMIN เท่านั้น
  if (!role || role.type !== RoleType.ADMIN) {
    return res.status(403).json({ error: 'Forbidden: Admin access required' }).end()
  }

  try {
    // หา config ที่มีอยู่ (ควรมีแค่ 1 document)
    const config = await LineOaConfig.findOne().exec()
    
    if (!config) {
      return res.status(404).json({ error: 'Configuration not found' }).end()
    }

    // ส่งเฉพาะข้อมูล bank config
    res.json({
      bankName: config.bankName || '',
      accountNumber: config.accountNumber || '',
      accountName: config.accountName || '',
    }).end()
  } catch (err) {
    console.error('Error fetching bank config:', err)
    res.status(500).json({ error: 'Internal server error' }).end()
  }
})

// POST /api/line-oa/bank-config - บันทึกหรืออัปเดต bank configuration
route.post('/bank-config', authMiddleware, async (req, res) => {
  const user = await getUser(req.session.user as IUserDoc)
  const role = await Role.findById(user?.role)
  
  // อนุญาตเฉพาะ ADMIN เท่านั้น
  if (!role || role.type !== RoleType.ADMIN) {
    return res.status(403).json({ error: 'Forbidden: Admin access required' }).end()
  }

  const { bankName, accountNumber, accountName } = req.body

  // Validate required fields
  if (!bankName || !accountNumber || !accountName) {
    return res.status(400).json({ 
      error: 'Missing required fields: bankName, accountNumber, accountName' 
    }).end()
  }

  try {
    // หา config ที่มีอยู่
    let config = await LineOaConfig.findOne().exec()
    
    if (config) {
      // อัปเดต config ที่มีอยู่
      config.bankName = bankName
      config.accountNumber = accountNumber
      config.accountName = accountName
      config.updatedBy = user.username
      await config.save()
    } else {
      // สร้าง config ใหม่ (ถ้ายังไม่มี)
      config = await LineOaConfig.create({
        channelAccessToken: '',
        channelSecret: '',
        channelId: '',
        bankName,
        accountNumber,
        accountName,
        updatedBy: user.username,
      })
    }

    res.json({
      bankName: config.bankName || '',
      accountNumber: config.accountNumber || '',
      accountName: config.accountName || '',
    }).end()
  } catch (err) {
    console.error('Error saving bank config:', err)
    res.status(500).json({ error: 'Internal server error' }).end()
  }
})

export default route

