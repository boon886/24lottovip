const User = require('../models/User');

const userService = {
  // ดึงข้อมูล upline ของผู้ใช้
  getUserUpline: async (userId, lottoId) => {
    const user = await User.findById(userId);
    if (!user) {
      throw new Error('ไม่พบข้อมูลผู้ใช้');
    }

    const upline = [];
    let parent = user.parent;
    let order = 1;
    let hasMoreParent = true;

    if (parent) {
      do {
        const up = await User.findById(parent);
        if (!up) break;

        const userUplineData = userService.processUserUplineData(up, lottoId, order);
        upline.push(userUplineData);
        
        parent = up.parent;
        order++;
        
        if (!parent) {
          hasMoreParent = false;
        }
      } while (hasMoreParent);
    }

    return upline;
  },

  // ประมวลผลข้อมูล upline สำหรับผู้ใช้แต่ละคน
  processUserUplineData: (user, lottoId, order) => {
    const SRT = user.shareRates;
    let SR = [];
    const PRTs = user.payRates;
    let PR = [];
    let CM = 0;

    // หา shareRates สำหรับ lottoId นี้
    for (let i = 0; i < SRT.length; i++) {
      if (SRT[i].lottoId == lottoId) {
        SR = SRT[i];
        break;
      }
    }

    // หา payRates สำหรับ "บาทละ 95"
    for (let i = 0; i < PRTs.length; i++) {
      if (PRTs[i].name.th == "บาทละ 95") {
        const lt = PRTs[i].lottos;
        for (let j = 0; j < lt.length; j++) {
          if (lt[j].lottoId == lottoId) {
            PR = lt[j].rate;
            CM = lt[j].commission;
            break;
          }
        }
      }
    }

    return {
      order: order,
      id: user._id,
      username: user.username,
      name: user.name,
      type: user.type,
      status: user.status,
      shareRates: SR,
      payRates: PR,
      commission: CM,
    };
  },

  // ดึงข้อมูลเครดิตของผู้ใช้
  getUserCredit: async (userId) => {
    const user = await User.findById(userId).select('usedCredit remainCredit totalCredit');
    if (!user) {
      throw new Error('ไม่พบข้อมูลผู้ใช้');
    }
    return user;
  }
};

module.exports = userService;
