const jwt = require('jsonwebtoken');
const { User } = require('../models/User');

async function requireAuth(req, res, next) {
  const token = req.cookies && req.cookies.token;
  if (!token) {
    return res.redirect('/login');
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // ค้นหา user ในฐานข้อมูลเพื่อตรวจสอบสิทธิ์
    const user = await User.findById(payload.sub).lean();
    if (!user) {
      console.log('User not found:', payload.sub);
      return res.redirect('/login');
    }

    // ตรวจสอบ authorization ตามกฎที่กำหนด
    const isAuthorized = await checkUserAuthorization(user);
    if (!isAuthorized) {
      console.log('User not authorized:', user.username, 'type:', user.type);
      return res.status(403).render('error', {
        message: 'ไม่มีสิทธิ์เข้าถึง',
        error: 'คุณไม่มีสิทธิ์เข้าถึงระบบ Admin กรุณาติดต่อผู้ดูแลระบบ'
      });
    }

    req.user = {
      id: payload.sub,
      username: payload.username,
      type: user.type,
      parent: user.parent
    };
    return next();
  } catch (err) {
    console.error('Auth error:', err);
    return res.redirect('/login');
  }
}

async function checkUserAuthorization(user) {
  // Rule 1: Allow users with type = "admin"
  if (user.type === 'admin') {
    return true;
  }

  // Rule 2: Allow users with type = "assistant" who are parent of specific user ID
  if (user.type === 'assistant') {
    const targetChildId = '679732153f9766b88b3aaaab';

    try {
      // ตรวจสอบว่า user นี้เป็น parent ของ targetChildId หรือไม่
      const childUser = await User.findById(targetChildId).lean();
      if (childUser && childUser.parent && childUser.parent.toString() === user._id.toString()) {
        return true;
      }
    } catch (err) {
      console.error('Error checking child relationship:', err);
    }
  }

  return false;
}

module.exports = { requireAuth };

