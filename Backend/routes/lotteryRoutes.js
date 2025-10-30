const express = require('express');
const router = express.Router();
const lotteryController = require('../controllers/lotteryController');
const userController = require('../controllers/userController');
const betController = require('../controllers/betController');

// ✅ Specific routes ต้องอยู่ก่อน parameterized routes
// GET /api/lottery/periods - ดึงข้อมูลรอบหวยทั้งหมด
router.get('/periods', lotteryController.getAllPeriods);

// GET /api/lottery/periods/date/:date - ดึงข้อมูลรอบหวยตามวันที่
router.get('/periods/date/:date', lotteryController.getAllPeriodsByDate);

// GET /api/lottery/periods/open - ดึงข้อมูลรอบหวยที่ยังไม่ปิด
router.get('/periods/open', lotteryController.getOpenPeriods);

// GET /api/lottery/periods/closed - ดึงข้อมูลผลหวยที่ปิดแล้ว (ใหม่)
router.get('/periods/closed', lotteryController.getClosedPeriods);

// GET /api/lottery/periods/closed/date/:date - ดึงข้อมูลผลหวยที่ปิดแล้วตามวันที่ (ใหม่)
router.get('/periods/closed/date/:date', lotteryController.getClosedPeriodsByDate);

// GET /api/lottery/categories - ดึงข้อมูล lotto_categories (ใหม่)
router.get('/categories', lotteryController.getLotteryCategories);

// GET /api/lottery/periods/daily - ดึงข้อมูลหวยรายวัน
router.get('/periods/daily', lotteryController.getDailyLottery);

// GET /api/lottery/periods/categorized - ดึงข้อมูลหวยแบบแยกหมวดหมู่
router.get('/periods/categorized', lotteryController.getLotteryPeriodsByCategory);

// POST /api/lottery/periods - สร้างรอบหวยใหม่
router.post('/periods', lotteryController.createPeriod);

// ✅ Parameterized routes อยู่หลัง specific routes
// GET /api/lottery/periods/:id - ดึงข้อมูลรอบหวยตาม ID
router.get('/periods/:id', lotteryController.getPeriodById);

// PUT /api/lottery/periods/:id - อัพเดทข้อมูลรอบหวย
router.put('/periods/:id', lotteryController.updatePeriod);

// PUT /api/lottery/periods/:id/result - อัปเดตผลหวย
router.put('/periods/:id/result', lotteryController.updateLotteryResult);

// GET /api/lottery/:id - ดึงข้อมูลหวยตาม ID (ต้องอยู่หลัง /periods routes)
router.get('/:id', lotteryController.getLotteryById);

// POST /api/lottery/ensure-and-period - รวม ensure user + ดึง period เดียว
router.post('/ensure-and-period', async (req, res) => {

  try {


    console.log("========================================================")
    console.log('🔍 ensure-and-period request:', req.body);
    console.log("========================================================")



    // รองรับทั้ง lud และ uld (สะกดได้ทั้งสองแบบ)
    const { lud, uld, pid, name } = req.body || {};
    const username = (lud || uld || '').trim();
    if (!username && !pid) {
      return res.status(400).json({ success: false, message: 'ต้องระบุอย่างน้อย lud หรือ pid' });
    }

    // helper เรียก controller แบบ promise เพื่อดึงผลลัพธ์ JSON (รองรับ async/await และการ reject)
    const callController = (controllerFn, { params = {}, body = {}, query = {} } = {}) => {
      return new Promise((resolve) => {
        const fakeReq = { params, body, query, method: 'POST', headers: {}, get: () => undefined };
        const fakeRes = {
          status(code) { this.statusCode = code; return this; },
          json(payload) { resolve({ status: this.statusCode || 200, payload }); },
          send(payload) { resolve({ status: this.statusCode || 200, payload }); },
          end() { resolve({ status: this.statusCode || 200, payload: null }); },
        };
        const next = (err) => {
          if (err) {
            return resolve({ status: 500, payload: { success: false, message: err.message || 'Internal error' } });
          }
          return resolve({ status: 200, payload: null });
        };

        let settled = false;
        const settleOnce = (value) => {
          if (!settled) { settled = true; resolve(value); }
        };

        try {
          const maybePromise = controllerFn(fakeReq, fakeRes, next);
          if (maybePromise && typeof maybePromise.then === 'function') {
            maybePromise.catch((e) => {
              settleOnce({ status: 500, payload: { success: false, message: e?.message || 'Internal error' } });
            });
          }
        } catch (e) {
          settleOnce({ status: 500, payload: { success: false, message: e?.message || 'Internal error' } });
        }

        // timeout กันเคสที่ controller ไม่เรียก res เลย
        setTimeout(() => {
          settleOnce({ status: 504, payload: { success: false, message: 'Upstream controller timeout' } });
        }, 10000);
      });
    };

    const tasks = [];
    const result = { success: true };

    if (username) {
      tasks.push(
        callController(userController.ensureUserByUsername, {
          body: { username: username, name: name || username }
        }).then(async (r) => {
          result.user = r.payload.user || null;
          if (result.user && result.user.id) {
            const bal = await callController(betController.getBalance, {
              query: { userId: result.user.id }
            });
            const balancePayload = bal?.payload || {};
            const balance = balancePayload?.data?.balance ?? balancePayload?.balance ?? null;
            if (balance !== null) {
              result.user.balance = balance;
              result.balance = balance;
            }
          }
        })
      );
    }
    if (pid) {
      tasks.push(
        callController(lotteryController.getPeriodById, {
          params: { id: pid }
        }).then((r) => { result.period = r.payload; })
      );
    }

    await Promise.all(tasks);
    return res.json(result);


    console.log("========================================================")
    console.log('🔍 end ensure-and-period:');
    console.log("========================================================")

  } catch (error) {
    console.error('❌ ensure-and-period error:', error);
    return res.status(500).json({ success: false, message: error?.message || 'Internal error' });
  }



});

module.exports = router;
