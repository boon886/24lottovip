const User = require('../models/User');
const mongoose = require('mongoose');

const memberController = {
  /**
   * POST /api/member/:id/payrate
   * อัปเดต payRates ของ member
   * 
   * Request body: Array of ChangedUserPayRate
   * {
   *   id: string,  // rateId
   *   enabled: boolean,
   *   lottos: Array<{
   *     lottoId: string,
   *     enabled: boolean,
   *     rate: { "2บน": number, ... },
   *     commission: { "2บน": number, ... }
   *   }>
   * }
   */
  updatePayRate: async (req, res) => {
    try {
      console.log('📥 POST /api/member/:id/payrate - Request received');
      console.log('Member ID:', req.params.id);
      console.log('Request body:', JSON.stringify(req.body, null, 2));

      const parentUser = req.user; // ได้จาก authMiddleware
      const memberId = req.params.id;
      const changedPayRates = req.body;

      // ตรวจสอบว่า memberId เป็น valid ObjectId
      if (!mongoose.Types.ObjectId.isValid(memberId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid member ID format'
        });
      }

      // ตรวจสอบว่า body เป็น array
      if (!Array.isArray(changedPayRates)) {
        return res.status(400).json({
          success: false,
          message: 'Request body ต้องเป็น array'
        });
      }

      // อัปเดต payRates โดยใช้ Mongoose document methods
      // ดึง member และตรวจสอบว่าเป็นลูกของ parentUser
      const memberDoc = await User.findOne({
        _id: memberId,
        parent: parentUser._id,
        type: 'member',
      });
      if (!memberDoc) {
        return res.status(404).json({
          success: false,
          message: 'ไม่พบ member'
        });
      }

      // อัปเดต payRates สำหรับแต่ละ payRate
      for (const payRate of changedPayRates) {
        // ตรวจสอบว่า payRate.id เป็น valid ObjectId
        if (!payRate.id || !mongoose.Types.ObjectId.isValid(payRate.id)) {
          console.warn('⚠️ Invalid payRate.id:', payRate.id);
          continue;
        }

        // ค้นหา payRate ใน member โดยใช้ _id (ไม่ใช่ rateId)
        let userPayRate = memberDoc.payRates.id(payRate.id);
        
        // ถ้าไม่พบด้วย .id() ให้ลองหาแบบ manual
        if (!userPayRate) {
          userPayRate = memberDoc.payRates.find(
            (r) => r._id && (r._id.toString() === payRate.id || String(r._id) === payRate.id)
          );
        }

        if (!userPayRate) {
          console.warn(`⚠️ PayRate ${payRate.id} not found in member ${memberId}`);
          continue;
        }

        // อัปเดต enabled ของ payRate ถ้ามี
        if (payRate.enabled !== undefined) {
          userPayRate.enabled = payRate.enabled;
        }

        // อัปเดตแต่ละ lotto ใน payRate
        for (const lotto of payRate.lottos) {
          // ตรวจสอบว่า lotto.lottoId เป็น valid ObjectId
          if (!lotto.lottoId || !mongoose.Types.ObjectId.isValid(lotto.lottoId)) {
            console.warn('⚠️ Invalid lotto.lottoId:', lotto.lottoId);
            continue;
          }

          const lottoId = new mongoose.Types.ObjectId(lotto.lottoId);
          
          // ค้นหา lotto ใน payRate
          const userLotto = userPayRate.lottos.find(
            (l) => l.lottoId && l.lottoId.toString() === lotto.lottoId
          );

          if (userLotto) {
            // อัปเดต lotto ที่มีอยู่แล้ว
            if (lotto.enabled !== undefined) {
              userLotto.enabled = lotto.enabled;
            }
            if (lotto.rate) {
              userLotto.rate = lotto.rate;
            }
            if (lotto.commission) {
              userLotto.commission = lotto.commission;
            }
          } else {
            // เพิ่ม lotto ใหม่ถ้ายังไม่มี
            userPayRate.lottos.push({
              lottoId: lottoId,
              enabled: lotto.enabled !== undefined ? lotto.enabled : true,
              rate: lotto.rate || {},
              commission: lotto.commission || {},
            });
          }
        }
      }

      // อัปเดต updatedAt และ updatedBy
      memberDoc.updatedAt = new Date();
      memberDoc.updatedBy = parentUser._id;

      // บันทึกการเปลี่ยนแปลง
      await memberDoc.save();

      // ดึงข้อมูล member ใหม่หลังจากอัปเดต
      const updatedMember = await User.findOne({
        _id: memberId,
        parent: parentUser._id,
        type: 'member',
      }).populate('parent');

      if (!updatedMember) {
        return res.status(404).json({
          success: false,
          message: 'ไม่พบ member หลังจากอัปเดต'
        });
      }

      console.log('✅ Successfully updated payRates for member:', memberId);

      return res.json({
        success: true,
        data: updatedMember
      });
    } catch (error) {
      console.error('❌ Error in updatePayRate:', error);
      return res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการอัปเดต payRates',
        error: error.message
      });
    }
  },

  /**
   * POST /api/member/:id/copy-payrate
   * คัดลอก payRate จาก lotto หนึ่งไปยัง lotto อื่นๆ
   */
  copyPayRate: async (req, res) => {
    try {
      console.log('📥 POST /api/member/:id/copy-payrate - Request received');
      console.log('Member ID:', req.params.id);
      console.log('Request body:', JSON.stringify(req.body, null, 2));

      const parentUser = req.user;
      const memberId = req.params.id;
      const { source, targets } = req.body;

      if (!mongoose.Types.ObjectId.isValid(memberId)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid member ID format'
        });
      }

      if (!source || !Array.isArray(targets) || targets.length === 0) {
        return res.status(400).json({
          success: false,
          message: 'กรุณาระบุ source และ targets'
        });
      }

      const member = await User.findOne({
        _id: memberId,
        parent: parentUser._id,
        type: 'member',
      });

      if (!member) {
        return res.status(400).json({
          success: false,
          message: 'ไม่พบ member หรือไม่มีสิทธิ์ในการแก้ไข'
        });
      }

      // TODO: Implement copy payRate logic
      // คัดลอก rate และ commission จาก source lotto ไปยัง target lottos

      const updatedMember = await User.findById(memberId).populate('parent');

      return res.json({
        success: true,
        data: updatedMember
      });
    } catch (error) {
      console.error('❌ Error in copyPayRate:', error);
      return res.status(500).json({
        success: false,
        message: 'เกิดข้อผิดพลาดในการคัดลอก payRate',
        error: error.message
      });
    }
  }
};

module.exports = memberController;

