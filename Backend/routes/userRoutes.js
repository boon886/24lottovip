const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// Middleware สำหรับ logging requests
router.use((req, res, next) => {
    const isPayrates = req.path === '/payrates' || req.originalUrl.includes('/payrates');
    if (isPayrates) {
        console.log('🔍 [USER ROUTES] /payrates request detected');
        console.log(`   Method: ${req.method}`);
        console.log(`   Path: ${req.path}`);
        console.log(`   OriginalUrl: ${req.originalUrl}`);
        console.log(`   Authorization: ${req.headers.authorization ? 'Bearer ***' : 'MISSING'}`);
        console.log(`   All headers keys:`, Object.keys(req.headers));
    }
    console.log(`${req.method} ${req.originalUrl}`, req.body ? 'with body:' : '');
    if (!isPayrates) {
        console.log('Request headers:', req.headers);
    }
    if (req.body && Object.keys(req.body).length > 0) {
        console.log('Request body:', req.body);
    }
    next();
});

// POST /api/users/ensure - ตรวจสอบหรือสร้างผู้ใช้ตาม username (ใช้กับ LINE OA)
router.post('/ensure', userController.ensureUserByUsername);

// GET /api/users - ดึงรายการผู้ใช้ (รองรับ parent, type, status query parameters)
// ⚠️ ต้องอยู่ก่อน route /:id เพื่อไม่ให้ match parameterized route
router.get('/', userController.getUsers);

// GET /api/users/payrates - ดึงข้อมูล payRates ของผู้ใช้ที่ login (ต้องมี token)
// ⚠️ ต้องอยู่ก่อน route /:id เพื่อไม่ให้ match parameterized route
router.get('/payrates', userController.getPayRates);

// GET /api/users/:id - ดึงข้อมูลผู้ใช้ตาม ID (ทดแทน /getuser/:id)
router.get('/:id', userController.getUserById);

// PUT /api/users/:id - อัพเดทข้อมูลผู้ใช้ (ทดแทน /updateuser/:id)
router.put('/:id', userController.updateUser);

// GET /api/users/:id/upline - ดึงข้อมูล upline ของผู้ใช้
router.get('/:id/upline', userController.getUserUpline);

// GET /api/users/:id/credit - ดึงข้อมูลเครดิตของผู้ใช้
router.get('/:id/credit', userController.getUserCredit);

// === Bank Account Routes ===
// GET /api/users/:id/bank-accounts - ดึงข้อมูลบัญชีธนาคารทั้งหมด
router.get('/:id/bank-accounts', userController.getBankAccounts);

// POST /api/users/:id/bank-accounts - เพิ่มบัญชีธนาคารใหม่
router.post('/:id/bank-accounts', userController.addBankAccount);

// PUT /api/users/:id/bank-accounts/:bankAccountId - แก้ไขบัญชีธนาคาร
router.put('/:id/bank-accounts/:bankAccountId', userController.updateBankAccount);

// DELETE /api/users/:id/bank-accounts/:bankAccountId - ลบบัญชีธนาคาร  
router.delete('/:id/bank-accounts/:bankAccountId', userController.deleteBankAccount);

// PUT /api/users/:id/bank-accounts/:bankAccountId/set-default - ตั้งเป็นบัญชีหลัก
router.put('/:id/bank-accounts/:bankAccountId/set-default', userController.setDefaultBankAccount);

// === Transaction Routes ===
// GET /api/users/:id/credit-history - ดึงประวัติการทำรายการเครดิต
router.get('/:id/credit-history', userController.getCreditHistory);

// POST /api/users/:id/deposit - เติมเงิน
router.post('/:id/deposit', userController.deposit);

// POST /api/users/:id/withdraw - ถอนเงิน
router.post('/:id/withdraw', userController.withdraw);

module.exports = router;
