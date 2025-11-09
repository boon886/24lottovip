const User = require('../models/User');
const PayRate = require('../models/PayRate');
const mongoose = require('mongoose');

const payrateController = {
  /**
   * POST /api/payrate/multiple
   * อัปเดต payRates สำหรับหลาย users พร้อมกัน
   * 
   * Request body: Array of UserRate
   * {
   *   userId: string,
   *   rateId: string,
   *   lottoId: string,
   *   rate: { "2บน": number, "2ล่าง": number, ... },
   *   commission: { "2บน": number, "2ล่าง": number, ... }
   * }
   */
  updateMultiple: async (req, res) => {
    try {
      console.log('📥 POST /api/payrate/multiple - Request received');
      console.log('Request body:', JSON.stringify(req.body, null, 2));

      const parentUser = req.user; // ได้จาก authMiddleware
      const body = req.body;

      // ตรวจสอบว่า body เป็น array
      if (!Array.isArray(body)) {
        return res.status(400).json({
          success: false,
          message: 'Request body ต้องเป็น array'
        });
      }

      if (body.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Request body ไม่สามารถเป็น array ว่างได้'
        });
      }

      const changedUsers = [];

      // วนลูปอัปเดต payRates สำหรับแต่ละ user
      for (const rate of body) {
        try {
          // ตรวจสอบข้อมูลที่จำเป็น
          if (!rate.userId || !rate.rateId || !rate.lottoId) {
            console.warn('⚠️ Missing required fields:', rate);
            continue;
          }

          // ตรวจสอบว่า userId และ rateId เป็น valid ObjectId
          if (!mongoose.Types.ObjectId.isValid(rate.userId) || 
              !mongoose.Types.ObjectId.isValid(rate.rateId) ||
              !mongoose.Types.ObjectId.isValid(rate.lottoId)) {
            console.warn('⚠️ Invalid ObjectId format:', rate);
            continue;
          }

          // ค้นหา user
          const user = await User.findById(rate.userId);
          if (!user) {
            console.warn(`⚠️ User not found: ${rate.userId}`);
            continue;
          }

          // ตรวจสอบว่า user นี้เป็นลูกของ parentUser หรือไม่
          if (user.parent && parentUser._id.toString() !== user.parent.toString()) {
            console.warn(`⚠️ User ${rate.userId} is not a child of ${parentUser._id}`);
            continue;
          }

          // ค้นหา payRate ที่มี rateId ตรงกัน
          const payRate = user.payRates.find(
            (r) => r.rateId && r.rateId.toString() === rate.rateId
          );

          if (payRate) {
            // ถ้ามี payRate อยู่แล้ว ให้อัปเดต lotto ที่มี lottoId ตรงกัน
            const lottoRate = payRate.lottos.find(
              (l) => l.lottoId && l.lottoId.toString() === rate.lottoId
            );

            if (lottoRate) {
              // อัปเดต rate และ commission (แทนที่ทั้งหมด)
              if (rate.rate) {
                lottoRate.rate = rate.rate;
              }
              if (rate.commission) {
                lottoRate.commission = rate.commission;
              }
            } else {
              // ถ้ายังไม่มี lotto นี้ ให้เพิ่มใหม่
              const newLotto = {
                lottoId: new mongoose.Types.ObjectId(rate.lottoId),
                enabled: true,
                rate: rate.rate || {},
                commission: rate.commission || {},
              };
              payRate.lottos.push(newLotto);
            }

            await user.save();
            changedUsers.push(user);
          } else {
            // ถ้ายังไม่มี payRate นี้ ให้ดึง default rate จาก PayRate collection
            const defaultRate = await PayRate.findById(rate.rateId);
            if (!defaultRate) {
              console.warn(`⚠️ PayRate not found: ${rate.rateId}`);
              continue;
            }

            // คัดลอก lottos จาก defaultRate และอัปเดต lotto ที่ตรงกับ rate.lottoId
            const lottos = defaultRate.lottos.map(l => {
              const lotto = {
                lottoId: l.lottoId,
                enabled: l.enabled !== false,
                rate: l.rate ? JSON.parse(JSON.stringify(l.rate)) : {},
                commission: l.commission ? JSON.parse(JSON.stringify(l.commission)) : {},
              };

              // ถ้าเป็น lotto ที่ต้องการอัปเดต ให้แทนที่ rate และ commission
              if (l.lottoId && l.lottoId.toString() === rate.lottoId) {
                if (rate.rate) {
                  lotto.rate = rate.rate;
                }
                if (rate.commission) {
                  lotto.commission = rate.commission;
                }
              }

              return lotto;
            });

            // ถ้า lotto ไม่มีใน defaultRate ให้เพิ่มใหม่
            const lottoExists = lottos.some(
              l => l.lottoId && l.lottoId.toString() === rate.lottoId
            );
            if (!lottoExists) {
              lottos.push({
                lottoId: new mongoose.Types.ObjectId(rate.lottoId),
                enabled: true,
                rate: rate.rate || {},
                commission: rate.commission || {},
              });
            }

            // เพิ่ม payRate ใหม่ให้ user
            const newPayRate = {
              rateId: new mongoose.Types.ObjectId(rate.rateId),
              name: defaultRate.name || {},
              enabled: defaultRate.enabled !== false,
              default: defaultRate.default === true,
              lottos: lottos,
            };

            user.payRates.push(newPayRate);
            await user.save();
            changedUsers.push(user);
          }
        } catch (error) {
          console.error(`❌ Error processing rate for user ${rate.userId}:`, error);
          // ยังคงดำเนินการต่อกับ user ถัดไป
          continue;
        }
      }

      // ส่งคืนข้อมูล users ที่ถูกอัปเดต
      const serializedUsers = changedUsers.map(user => ({
        _id: user._id,
        username: user.username,
        name: user.name,
        payRates: user.payRates,
      }));

      console.log(`✅ Successfully updated ${changedUsers.length} users`);

      return res.json({
        success: true,
        message: `อัปเดต payRates สำเร็จสำหรับ ${changedUsers.length} users`,
        data: serializedUsers
      });
    } catch (error) {
      console.error('❌ Error in updateMultiple:', error);
      return res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการอัปเดต payRates',
        error: error.message
      });
    }
  }
};

module.exports = payrateController;

