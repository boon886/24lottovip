const User = require('../models/User');
const UserCredit = require('../models/UserCredit');
const userService = require('../services/userService');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');

const userController = {
  // POST /api/auth/login - เข้าสู่ระบบและส่งคืน JWT และข้อมูลผู้ใช้
  login: async (req, res) => {
    try {
      const { username, password, userType } = req.body || {};

      // ตรวจสอบข้อมูลที่จำเป็น
      if (!username || !password) {
        return res.status(400).json({
          success: false,
          message: 'กรุณากรอกข้อมูลให้ครบถ้วน'
        });
      }

      // ค้นหาผู้ใช้
      const user = await User.findOne({ username }).lean();
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'ไม่พบผู้ใช้ในระบบ'
        });
      }

      // ตรวจสอบรหัสผ่าน (รองรับทั้งกรณีที่เก็บเป็น bcrypt hash หรือ plain)
      let isMatch = false;
      try {
        if (user.password) {
          isMatch = await bcrypt.compare(password, user.password);
        }
      } catch (_) {
        // noop
      }
      if (!isMatch) {
        // เผื่อกรณีเก็บรหัสผ่านเป็น plain ในสภาพแวดล้อม dev
        isMatch = user.password === password;
      }
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง'
        });
      }

      // สร้าง JWT token
      const payload = {
        userId: String(user._id),
        username: user.username,
        gameId: 'mglotto',
        metadata: {
          game_id: 'mglotto',
          userType: userType || user.type || 'member'
        }
      };
      const token = jwt.sign(
        payload,
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '24h' }
      );

      // สร้างโครงสร้างข้อมูลผู้ใช้ที่จำเป็นสำหรับ frontend
      const safeUser = {
        id: String(user._id),
        username: user.username,
        name: user.name || user.username,
        type: user.type || 'member',
        status: user.status || 'active',
        remainCredit: user.remainCredit || 0,
        totalCredit: user.totalCredit || 0,
        usedCredit: user.usedCredit || 0,
      };

      return res.json({
        success: true,
        data: {
          token,
          user: safeUser,
        },
      });
    } catch (err) {
      console.error('Error in login:', err);
      const message = err?.message || 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์ กรุณาลองใหม่อีกครั้ง';
      return res.status(500).json({ success: false, message });
    }
  },
  // POST /api/users/ensure - ตรวจสอบหรือสร้างผู้ใช้ตาม username (ใช้กับ LINE OA)
  ensureUserByUsername: async (req, res) => {
    try {
      const { username, name, parentId, pictureUrl, statusMessage } = req.body || {};

      if (!username || typeof username !== 'string' || username.trim() === '') {
        return res.status(400).json({ success: false, message: 'กรุณาระบุ username' });
      }

      // Check if MongoDB is connected
      if (mongoose.connection.readyState !== 1) {
        console.log('⚠️  MongoDB not connected, returning mock user data');
        return res.json({
          success: true,
          user: {
            id: 'mock_user_id_' + Date.now(),
            username: username.trim(),
            name: name || username.trim(),
            parent: parentId || undefined,
            remainCredit: 1000,
            totalCredit: 1000,
            usedCredit: 0,
            status: 'active',
            type: 'member',
            pictureUrl: pictureUrl || null,
            statusMessage: statusMessage || null,
          },
        });
      } else {
        // 1) ตรวจสอบว่ามีผู้ใช้งานอยู่แล้วตาม username หรือไม่
        const existingUser = await User.findOne({ username: username.trim() });
        if (existingUser) {
          // อัพเดทข้อมูล LINE profile ถ้ามีการส่งมา (อัพเดทเฉพาะถ้ามีข้อมูลใหม่)
          const updateData = {};
          if (pictureUrl !== undefined) {
            updateData.pictureUrl = pictureUrl || null;
          }
          if (statusMessage !== undefined) {
            updateData.statusMessage = statusMessage || null;
          }
          if (name !== undefined && name !== existingUser.name) {
            updateData.name = name;
          }

          // อัพเดทข้อมูลถ้ามีการเปลี่ยนแปลง
          if (Object.keys(updateData).length > 0) {
            await User.findByIdAndUpdate(existingUser._id, updateData, { new: true });
          }

          // ดึงข้อมูลล่าสุด
          const updatedUser = await User.findById(existingUser._id);

          return res.json({
            success: true,
            user: {
              id: updatedUser._id,
              username: updatedUser.username,
              name: updatedUser.name,
              remainCredit: updatedUser.remainCredit || 0,
              totalCredit: updatedUser.totalCredit || 0,
              usedCredit: updatedUser.usedCredit || 0,
              status: updatedUser.status || 'active',
              type: updatedUser.type || 'member',
              pictureUrl: updatedUser.pictureUrl || null,
              statusMessage: updatedUser.statusMessage || null,
            },
          });
        }

        // 2) เตรียม parent (ถ้าระบุมาและค้นหาเจอ)
        let parentUser = null;
        if (parentId && mongoose.Types.ObjectId.isValid(parentId)) {
          try {
            parentUser = await User.findById(parentId);
          } catch (parentErr) {
            console.error('Error finding parent user:', parentErr);
          }
        }

        // 3) คัดลอก rate จาก parent ถ้ามี
        let shareRates = [];
        if (parentUser && Array.isArray(parentUser.shareRates) && parentUser.shareRates.length > 0) {
          shareRates = parentUser.shareRates.map(parentShareRate => ({
            lottoId: parentShareRate.lottoId,
            enabled: parentShareRate.enabled !== undefined ? parentShareRate.enabled : true,
            receive_rate: parentShareRate.downline_rate || 0,
            keep_rate: parentShareRate.downline_rate || 0,
            downline_rate: 0
          }));
        }

        let payRates = [];
        if (parentUser && Array.isArray(parentUser.payRates) && parentUser.payRates.length > 0) {
          payRates = JSON.parse(JSON.stringify(parentUser.payRates));
        }

        // 4) สร้างผู้ใช้ใหม่โดยไม่บังคับต้องมี parent
        const createdUser = await User.create({
          name: name || username.trim(),
          username: username.trim(),
          parent: parentUser ? parentUser._id : undefined,
          type: 'member',
          status: 'normal',
          usedCredit: 0,
          remainCredit: 0,
          totalCredit: 0,
          shareRates: shareRates,
          payRates: payRates,
          pictureUrl: pictureUrl || null,
          statusMessage: statusMessage || null,
        });

        return res.json({
          success: true,
          user: {
            id: createdUser._id,
            username: createdUser.username,
            name: createdUser.name,
            remainCredit: createdUser.remainCredit || 0,
            totalCredit: createdUser.totalCredit || 0,
            usedCredit: createdUser.usedCredit || 0,
            status: createdUser.status || 'active',
            type: createdUser.type || 'member',
            pictureUrl: createdUser.pictureUrl || null,
            statusMessage: createdUser.statusMessage || null,
          },
        });
      }
    } catch (err) {
      console.error('Error in ensureUserByUsername:', err);
      res.status(500).json({ success: false, message: err.message || 'เกิดข้อผิดพลาดในการตรวจสอบผู้ใช้' });
    }
  },
  // GET /api/users/:id - ดึงข้อมูลผู้ใช้ตาม ID
  getUserById: async (req, res) => {
    try {
      const { id } = req.params;

      // ป้องกันไม่ให้ match "/payrates" (ควร match route /payrates แทน)
      if (id === 'payrates' || id === 'payrates/') {
        console.error('⚠️ getUserById was called with "payrates" - route should match /payrates instead');
        return res.status(400).json({
          success: false,
          message: 'Invalid route - use /api/users/payrates instead'
        });
      }

      // ตรวจสอบว่า ID เป็น valid ObjectId หรือไม่
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid user ID format' });
      }

      const user = await User.findById(id).populate('parent');

      if (!user) {
        return res.status(404).json({ message: 'ไม่พบข้อมูลผู้ใช้' });
      }

      res.json(user);
    } catch (err) {
      console.error('Error in getUserById:', err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/users/:id/upline - ดึงข้อมูล upline ของผู้ใช้
  getUserUpline: async (req, res) => {
    try {
      const { id: userId } = req.params;
      const { lottoId } = req.query;

      const upline = await userService.getUserUpline(userId, lottoId);
      res.json(upline);
    } catch (err) {
      console.log(err);
      res.status(500).json({ message: err.message });
    }
  },

  // GET /api/users/:id/credit - ดึงข้อมูลเครดิตของผู้ใช้
  getUserCredit: async (req, res) => {
    try {
      const { id } = req.params;
      const user = await userService.getUserCredit(id);
      res.json(user);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // PUT /api/users/:id - อัพเดทข้อมูลผู้ใช้ (ทดแทน /updateuser/:id)
  updateUser: async (req, res) => {
    try {
      const { id } = req.params;
      // TODO: Implement update user logic from /updateuser/:id
      res.json({ message: 'Update user - coming soon', id });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // === Bank Account Controllers ===

  // GET /api/users/:id/bank-accounts - ดึงข้อมูลบัญชีธนาคารทั้งหมด
  getBankAccounts: async (req, res) => {
    try {
      const { id } = req.params;
      console.log('getBankAccounts called with ID:', id);

      // ตรวจสอบว่า ID เป็น valid ObjectId หรือไม่
      if (!mongoose.Types.ObjectId.isValid(id)) {
        console.log('Invalid ObjectId format:', id);
        return res.status(400).json({ message: 'Invalid user ID format' });
      }

      const user = await User.findById(id).select('bankAccounts');
      console.log('User found:', user ? 'Yes' : 'No');

      if (!user) {
        return res.status(404).json({ message: 'ไม่พบข้อมูลผู้ใช้' });
      }

      console.log('Bank accounts count:', user.bankAccounts ? user.bankAccounts.length : 0);
      res.json(user.bankAccounts || []);
    } catch (err) {
      console.error('Error in getBankAccounts:', err);
      res.status(500).json({ message: err.message });
    }
  },

  // POST /api/users/:id/bank-accounts - เพิ่มบัญชีธนาคารใหม่
  addBankAccount: async (req, res) => {
    try {
      const { id } = req.params;
      const { bankName, accountNumber, accountName, isDefault } = req.body;
      console.log('addBankAccount called with ID:', id);
      console.log('Request body:', req.body);

      // ตรวจสอบข้อมูลที่จำเป็น
      if (!bankName || !accountNumber || !accountName) {
        return res.status(400).json({
          message: 'กรุณากรอกข้อมูลให้ครบถ้วน'
        });
      }

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ message: 'ไม่พบข้อมูลผู้ใช้' });
      }

      // ตรวจสอบจำนวนบัญชีสูงสุด (5 บัญชี)
      if (user.bankAccounts && user.bankAccounts.length >= 5) {
        return res.status(400).json({
          message: 'คุณสามารถเพิ่มบัญชีธนาคารได้สูงสุด 5 บัญชี'
        });
      }

      // ตรวจสอบว่าเลขบัญชีซ้ำไหม
      const existingAccount = user.bankAccounts?.find(
        account => account.accountNumber === accountNumber && account.bankName === bankName
      );

      if (existingAccount) {
        return res.status(400).json({
          message: 'บัญชีธนาคารนี้มีอยู่ในระบบแล้ว'
        });
      }

      // ถ้าเป็นบัญชีแรก หรือ isDefault = true ให้ตั้งเป็นบัญชีหลัก
      const isFirstAccount = !user.bankAccounts || user.bankAccounts.length === 0;
      const shouldBeDefault = isFirstAccount || isDefault;

      // ถ้าตั้งเป็นบัญชีหลัก ให้ยกเลิกการเป็นบัญชีหลักของบัญชีอื่น
      if (shouldBeDefault && user.bankAccounts) {
        user.bankAccounts.forEach(account => {
          account.isDefault = false;
        });
      }

      // เพิ่มบัญชีใหม่
      const newBankAccount = {
        bankName,
        accountNumber,
        accountName,
        isDefault: shouldBeDefault,
        createdAt: new Date()
      };

      if (!user.bankAccounts) {
        user.bankAccounts = [];
      }
      user.bankAccounts.push(newBankAccount);

      await user.save();

      // ส่งกลับบัญชีที่เพิ่มใหม่ (พร้อม _id)
      const addedAccount = user.bankAccounts[user.bankAccounts.length - 1];
      res.status(201).json({
        id: addedAccount._id,
        bankName: addedAccount.bankName,
        accountNumber: addedAccount.accountNumber,
        accountName: addedAccount.accountName,
        isDefault: addedAccount.isDefault
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // PUT /api/users/:id/bank-accounts/:bankAccountId - แก้ไขบัญชีธนาคาร
  updateBankAccount: async (req, res) => {
    try {
      const { id, bankAccountId } = req.params;
      const { bankName, accountNumber, accountName } = req.body;

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ message: 'ไม่พบข้อมูลผู้ใช้' });
      }

      const bankAccount = user.bankAccounts.id(bankAccountId);
      if (!bankAccount) {
        return res.status(404).json({ message: 'ไม่พบบัญชีธนาคาร' });
      }

      // ตรวจสอบว่าเลขบัญชีซ้ำไหม (ยกเว้นบัญชีที่กำลังแก้ไข)
      const existingAccount = user.bankAccounts.find(
        account =>
          account._id.toString() !== bankAccountId &&
          account.accountNumber === accountNumber &&
          account.bankName === bankName
      );

      if (existingAccount) {
        return res.status(400).json({
          message: 'บัญชีธนาคารนี้มีอยู่ในระบบแล้ว'
        });
      }

      // อัปเดตข้อมูล
      if (bankName) bankAccount.bankName = bankName;
      if (accountNumber) bankAccount.accountNumber = accountNumber;
      if (accountName) bankAccount.accountName = accountName;

      await user.save();

      res.json({
        id: bankAccount._id,
        bankName: bankAccount.bankName,
        accountNumber: bankAccount.accountNumber,
        accountName: bankAccount.accountName,
        isDefault: bankAccount.isDefault
      });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // DELETE /api/users/:id/bank-accounts/:bankAccountId - ลบบัญชีธนาคาร
  deleteBankAccount: async (req, res) => {
    try {
      const { id, bankAccountId } = req.params;

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ message: 'ไม่พบข้อมูลผู้ใช้' });
      }

      const bankAccount = user.bankAccounts.id(bankAccountId);
      if (!bankAccount) {
        return res.status(404).json({ message: 'ไม่พบบัญชีธนาคาร' });
      }

      // หากเป็นบัญชีหลักและยังมีบัญชีอื่น ให้ตั้งบัญชีแรกเป็นบัญชีหลักแทน
      const wasDefault = bankAccount.isDefault;
      user.bankAccounts.pull(bankAccountId);

      if (wasDefault && user.bankAccounts.length > 0) {
        user.bankAccounts[0].isDefault = true;
      }

      await user.save();

      res.json({ message: 'ลบบัญชีธนาคารเรียบร้อยแล้ว' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // PUT /api/users/:id/bank-accounts/:bankAccountId/set-default - ตั้งเป็นบัญชีหลัก
  setDefaultBankAccount: async (req, res) => {
    try {
      const { id, bankAccountId } = req.params;

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({ message: 'ไม่พบข้อมูลผู้ใช้' });
      }

      const bankAccount = user.bankAccounts.id(bankAccountId);
      if (!bankAccount) {
        return res.status(404).json({ message: 'ไม่พบบัญชีธนาคาร' });
      }

      // ยกเลิกการเป็นบัญชีหลักของบัญชีอื่น
      user.bankAccounts.forEach(account => {
        account.isDefault = false;
      });

      // ตั้งบัญชีนี้เป็นบัญชีหลัก
      bankAccount.isDefault = true;

      await user.save();

      res.json({ message: 'ตั้งเป็นบัญชีหลักเรียบร้อยแล้ว' });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  },

  // === Transaction Controllers ===

  // GET /api/users/:id/credit-history - ดึงประวัติการทำรายการเครดิต
  getCreditHistory: async (req, res) => {
    try {
      const { id } = req.params;
      const { page = 1, limit = 20, transaction_type } = req.query;

      // ตรวจสอบว่า ID เป็น valid ObjectId หรือไม่
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid user ID format' });
      }

      // สร้าง query สำหรับค้นหา
      let query = { target: id };
      if (transaction_type) {
        query.transaction_type = transaction_type;
      }

      const skip = (page - 1) * limit;

      const [history, total] = await Promise.all([
        UserCredit.find(query)
          .populate('actor', 'username')
          .populate('target', 'username')
          .sort({ timestamp: -1 })
          .skip(skip)
          .limit(parseInt(limit))
          .lean(),
        UserCredit.countDocuments(query)
      ]);

      // จัดรูปแบบข้อมูลให้เหมาะกับ frontend
      const formattedHistory = history.map(record => ({
        id: record._id,
        type: record.transaction_type,
        amount: record.change_credit,
        oldCredit: record.old_credit,
        newCredit: record.new_credit,
        note: record.note,
        date: record.timestamp,
        actor: record.actorUsername,
        lottoBillId: record.lottoBillId,
        lottoname: record.lottoname
      }));

      res.json({
        data: formattedHistory,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / limit)
        }
      });
    } catch (err) {
      console.error('Error in getCreditHistory:', err);
      res.status(500).json({ message: err.message });
    }
  },

  // POST /api/users/:id/deposit - เติมเงิน
  deposit: async (req, res) => {
    try {
      const { id } = req.params;
      const { amount, note = 'การเติมเงิน' } = req.body;

      // ตรวจสอบข้อมูลเบื้องต้น
      if (!amount || amount <= 0) {
        return res.status(400).json({
          success: false,
          message: 'จำนวนเงินต้องมากกว่า 0'
        });
      }

      // ตรวจสอบว่า ID เป็น valid ObjectId หรือไม่
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid user ID format'
        });
      }

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'ไม่พบข้อมูลผู้ใช้'
        });
      }

      // เก็บข้อมูลเครดิตเดิม
      const oldCredit = user.remainCredit || 0;
      const newCredit = oldCredit + amount;
      const newTotalCredit = (user.totalCredit || 0) + amount;

      // อัปเดตเครดิตในฐานข้อมูล
      await User.findByIdAndUpdate(id, {
        remainCredit: newCredit,
        totalCredit: newTotalCredit,
        updatedAt: new Date()
      });

      // บันทึกประวัติการเติมเงิน
      await UserCredit.create({
        actor: id, // ผู้ใช้เติมเงินเอง
        actorUsername: user.username,
        target: id,
        targetUsername: user.username,
        old_credit: oldCredit,
        new_credit: newCredit,
        change_credit: amount,
        note: note,
        timestamp: new Date(),
        transaction_type: 'deposit'
      });

      console.log(`User Deposit: ${user.username} deposited ${amount} credits`);

      res.json({
        success: true,
        message: 'เติมเงินสำเร็จ',
        balance: newCredit,
        amount: amount
      });
    } catch (err) {
      console.error('Error in deposit:', err);
      res.status(500).json({
        success: false,
        message: err.message || 'เกิดข้อผิดพลาดในการเติมเงิน'
      });
    }
  },

  // POST /api/users/:id/withdraw - ถอนเงิน
  withdraw: async (req, res) => {
    try {
      const { id } = req.params;
      const { amount, bankAccountId, phoneNumber, note = 'การถอนเงิน' } = req.body;

      // ตรวจสอบข้อมูลเบื้องต้น
      if (!amount || amount <= 0) {
        return res.status(400).json({
          success: false,
          message: 'จำนวนเงินต้องมากกว่า 0'
        });
      }

      if (amount < 100) {
        return res.status(400).json({
          success: false,
          message: 'จำนวนเงินถอนต้องไม่น้อยกว่า 100 บาท'
        });
      }

      // ตรวจสอบว่า ID เป็น valid ObjectId หรือไม่
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid user ID format'
        });
      }

      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'ไม่พบข้อมูลผู้ใช้'
        });
      }

      // ตรวจสอบยอดเงินคงเหลือ
      const currentCredit = user.remainCredit || 0;
      if (amount > currentCredit) {
        return res.status(400).json({
          success: false,
          message: 'ยอดเงินไม่เพียงพอ'
        });
      }

      // ตรวจสอบข้อมูลปลายทาง (บัญชีธนาคารหรือ TrueWallet) และเตรียมรายละเอียดการถอน
      let withdrawNote = note;
      let withdrawal = {
        method: undefined,
        amount: amount,
        bankName: '',
        accountNumber: '',
        accountName: '',
        bankAccountId: undefined,
        phoneNumber: '',
        walletAddress: '',
        network: '',
        currency: '',
        reference: '',
        fee: 0,
        netAmount: 0,
        status: 'pending'
      };

      if (bankAccountId) {
        const bankAccount = user.bankAccounts.id(bankAccountId);
        if (!bankAccount) {
          return res.status(400).json({
            success: false,
            message: 'ไม่พบบัญชีธนาคารที่เลือก'
          });
        }
        withdrawal.method = 'bank';
        withdrawal.bankName = bankAccount.bankName || '';
        withdrawal.accountNumber = bankAccount.accountNumber || '';
        withdrawal.accountName = bankAccount.accountName || '';
        withdrawal.bankAccountId = bankAccountId;
        withdrawal.fee = 15;
        withdrawal.reference = `WBANK${Date.now()}`;
        withdrawNote += ` (${withdrawal.bankName} - ${withdrawal.accountNumber})`;
      } else if (phoneNumber) {
        withdrawal.method = 'truewallet';
        withdrawal.phoneNumber = phoneNumber;
        withdrawal.fee = Math.ceil(amount * 0.01);
        withdrawal.reference = `WTW${Date.now()}`;
        withdrawNote += ` (TrueWallet - ${phoneNumber})`;
      } else {
        return res.status(400).json({
          success: false,
          message: 'กรุณาระบุบัญชีปลายทาง'
        });
      }

      withdrawal.netAmount = Math.max(0, amount - (withdrawal.fee || 0));

      // คำนวณเครดิตใหม่
      const newCredit = currentCredit - amount;

      // อัปเดตเครดิตในฐานข้อมูล
      await User.findByIdAndUpdate(id, {
        remainCredit: newCredit,
        usedCredit: (user.usedCredit || 0) + amount,
        updatedAt: new Date()
      });

      // บันทึกประวัติการถอนเงิน พร้อมรายละเอียดการถอน
      await UserCredit.create({
        actor: id, // ผู้ใช้ถอนเงินเอง
        actorUsername: user.username,
        target: id,
        targetUsername: user.username,
        old_credit: currentCredit,
        new_credit: newCredit,
        change_credit: -amount, // ใช้ค่าลบสำหรับการถอน
        note: 'withdraw',
        timestamp: new Date(),
        transaction_type: 'withdraw',
        withdrawal: withdrawal
      });

      console.log(`User Withdraw: ${user.username} withdrew ${amount} credits`);

      res.json({
        success: true,
        message: 'ถอนเงินสำเร็จ',
        balance: newCredit,
        amount: amount,
        withdrawal: withdrawal
      });
    } catch (err) {
      console.error('Error in withdraw:', err);
      res.status(500).json({
        success: false,
        message: err.message || 'เกิดข้อผิดพลาดในการถอนเงิน'
      });
    }
  },

  // GET /api/users/payrates - ดึงข้อมูล payRates ของผู้ใช้ที่ login
  getPayRates: async (req, res) => {
    try {
      console.log('🔄 GET /api/users/payrates - Fetching user pay rates');
      console.log('📥 Request details:', {
        method: req.method,
        url: req.originalUrl,
        path: req.path,
        query: req.query,
        params: req.params,
        headers: {
          authorization: req.headers.authorization ? 'Bearer ***' : 'missing',
          'content-type': req.headers['content-type'],
          origin: req.headers.origin
        }
      });

      // Log all header keys to see what's being sent
      console.log('📋 All request headers:', Object.keys(req.headers).map(k => ({
        key: k,
        value: k.toLowerCase() === 'authorization' ? 'Bearer ***' : req.headers[k]
      })));

      // ดึง token จาก Authorization header (รองรับทั้ง lowercase และ uppercase)
      const authHeader = req.headers.authorization || req.headers.Authorization;
      console.log('🔍 Auth header check:', {
        hasAuthHeader: !!authHeader,
        startsWithBearer: authHeader?.startsWith('Bearer ') || authHeader?.startsWith('bearer '),
        authHeaderLength: authHeader?.length,
        authHeaderPreview: authHeader ? `${authHeader.substring(0, 20)}...` : null
      });

      if (!authHeader || (!authHeader.startsWith('Bearer ') && !authHeader.startsWith('bearer '))) {
        console.error('❌ Missing or invalid Authorization header');
        console.error('   Expected: Authorization: Bearer <token>');
        console.error('   Received:', authHeader ? `${authHeader.substring(0, 30)}...` : 'No Authorization header');
        console.error('   All header keys:', Object.keys(req.headers));
        return res.status(400).json({
          success: false,
          message: 'ไม่พบ token หรือรูปแบบ token ไม่ถูกต้อง',
          hint: 'กรุณาส่ง Authorization header ในรูปแบบ: Authorization: Bearer <token>',
          receivedHeaders: Object.keys(req.headers)
        });
      }

      const token = authHeader.substring(7); // ตัด 'Bearer ' หรือ 'bearer ' ออก
      console.log('✅ Token extracted, length:', token.length);

      // Decode token
      let decoded;
      const jwtSecret = process.env.JWT_SECRET || 'your-secret-key';
      console.log('🔐 JWT Verification:', {
        tokenLength: token.length,
        tokenPreview: `${token.substring(0, 20)}...${token.substring(token.length - 20)}`,
        jwtSecretLength: jwtSecret.length,
        jwtSecretPreview: `${jwtSecret.substring(0, 10)}...`
      });

      try {
        decoded = jwt.verify(token, jwtSecret);
        console.log('✅ JWT decoded successfully:', {
          userId: decoded.userId,
          username: decoded.username,
          exp: decoded.exp ? new Date(decoded.exp * 1000).toISOString() : 'no exp',
          iat: decoded.iat ? new Date(decoded.iat * 1000).toISOString() : 'no iat'
        });
      } catch (jwtError) {
        console.error('❌ JWT verification error:', {
          name: jwtError.name,
          message: jwtError.message,
          expiredAt: jwtError.expiredAt ? new Date(jwtError.expiredAt).toISOString() : null
        });

        let errorMessage = 'Token ไม่ถูกต้องหรือหมดอายุ';
        if (jwtError.name === 'TokenExpiredError') {
          errorMessage = 'Token หมดอายุแล้ว กรุณาเข้าสู่ระบบใหม่';
        } else if (jwtError.name === 'JsonWebTokenError') {
          errorMessage = 'Token ไม่ถูกต้อง';
        }

        return res.status(401).json({
          success: false,
          message: errorMessage,
          error: jwtError.name
        });
      }

      // ค้นหาผู้ใช้
      const userId = decoded.userId;
      const user = await User.findById(userId).lean();

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'ไม่พบผู้ใช้ในระบบ'
        });
      }

      console.log(`✅ Found user: ${user.username} (${userId})`);

      // แปลง payRates ให้ตรงกับรูปแบบที่ BettingInterface ต้องการ
      let payRates = [];
      if (user.payRates && Array.isArray(user.payRates) && user.payRates.length > 0) {
        payRates = user.payRates.map((payRate) => {
          // หา lotto ที่ enabled สำหรับแปลงเป็น rates และ discounts
          const enabledLottos = payRate.lottos?.filter(l => l.enabled !== false) || [];

          // ใช้ lotto แรกที่มี enabled หรือ lotto แรกที่มี (ถ้าไม่มี enabled)
          const defaultLotto = enabledLottos.length > 0 ? enabledLottos[0] : (payRate.lottos?.[0] || {});

          // แปลง rate เป็นรูปแบบที่ BettingInterface ต้องการ
          const rates = {};
          const discounts = {};

          if (defaultLotto.rate) {
            // แปลงชื่อ field จากรูปแบบเก่าเป็นรูปแบบใหม่
            rates.twoDigitTop = defaultLotto.rate['2บน'] || defaultLotto.rate['2ตัวบน'] || 0;
            rates.twoDigitBottom = defaultLotto.rate['2ล่าง'] || defaultLotto.rate['2ตัวล่าง'] || 0;
            rates.threeDigitTop = defaultLotto.rate['3บน'] || defaultLotto.rate['3ตัวบน'] || 0;
            rates.threeDigitTod = defaultLotto.rate['3โต้ด'] || defaultLotto.rate['3ตัวโต้ด'] || 0;
            rates.runningTop = defaultLotto.rate['วิ่งบน'] || defaultLotto.rate['รูดบน'] || 0;
            rates.runningBottom = defaultLotto.rate['วิ่งล่าง'] || defaultLotto.rate['รูดล่าง'] || 0;
          }

          if (defaultLotto.commission) {
            // commission = discount
            discounts.twoDigitTop = defaultLotto.commission['2บน'] || defaultLotto.commission['2ตัวบน'] || 0;
            discounts.twoDigitBottom = defaultLotto.commission['2ล่าง'] || defaultLotto.commission['2ตัวล่าง'] || 0;
            discounts.threeDigitTop = defaultLotto.commission['3บน'] || defaultLotto.commission['3ตัวบน'] || 0;
            discounts.threeDigitTod = defaultLotto.commission['3โต้ด'] || defaultLotto.commission['3ตัวโต้ด'] || 0;
            discounts.runTop = defaultLotto.commission['วิ่งบน'] || defaultLotto.commission['รูดบน'] || 0;
            discounts.runBottom = defaultLotto.commission['วิ่งล่าง'] || defaultLotto.commission['รูดล่าง'] || 0;
          }

          // สร้าง limits (อาจต้องดึงจากที่อื่น หรือใช้ค่า default)
          const limits = {
            twoDigitTop: 999999,
            twoDigitBottom: 999999,
            threeDigitTop: 999999,
            threeDigitTod: 999999,
            runTop: 999999,
            runBottom: 999999
          };

          return {
            _id: payRate.rateId || payRate._id,
            name: payRate.name?.th || payRate.name?.en || 'ไม่ระบุชื่อ',
            description: payRate.name?.en || payRate.name?.th || '',
            isDefault: payRate.default === true,
            isActive: payRate.enabled !== false,
            rates: rates,
            discounts: discounts,
            limits: limits
          };
        }).filter(pr => pr.isActive); // กรองเฉพาะที่ active
      }

      console.log(`✅ Returning ${payRates.length} pay rates for user ${user.username}`);

      return res.json({
        success: true,
        data: payRates,
        message: `พบ ${payRates.length} เรทจ่าย`
      });
    } catch (error) {
      console.error('❌ Error fetching pay rates:', error);
      return res.status(500).json({
        success: false,
        message: 'ไม่สามารถดึงข้อมูลเรทจ่ายได้',
        error: error.message
      });
    }
  },

  // GET /api/users - ดึงรายการผู้ใช้ (รองรับ parent query parameter)
  getUsers: async (req, res) => {
    try {
      const { parent, type, status, limit = 1000 } = req.query;

      // สร้าง query
      const query = {};

      // กรองตาม parent
      if (parent) {
        // ตรวจสอบว่า parent เป็น ObjectId ที่ valid หรือไม่
        if (mongoose.Types.ObjectId.isValid(parent)) {
          query.parent = new mongoose.Types.ObjectId(parent);
        } else {
          return res.status(400).json({
            success: false,
            message: 'Invalid parent ID format'
          });
        }
      }

      // กรองตาม type
      if (type) {
        query.type = type;
      }

      // กรองตาม status
      if (status) {
        query.status = status;
      }

      // ดึงข้อมูล
      const users = await User.find(query)
        .select('-password') // ไม่ส่ง password
        .limit(parseInt(limit))
        .lean();

      return res.json({
        success: true,
        users: users,
        count: users.length
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      return res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการดึงข้อมูลผู้ใช้',
        error: error.message
      });
    }
  }
};

module.exports = userController;
