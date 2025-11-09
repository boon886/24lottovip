const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Authentication middleware - ตรวจสอบ JWT token และเพิ่มข้อมูล user ใน req
 */
const authMiddleware = async (req, res, next) => {
  try {
    // ดึง token จาก Authorization header
    const authHeader = req.headers.authorization || req.headers.Authorization;
    
    if (!authHeader || (!authHeader.startsWith('Bearer ') && !authHeader.startsWith('bearer '))) {
      return res.status(401).json({
        success: false,
        message: 'ไม่พบ token หรือรูปแบบ token ไม่ถูกต้อง'
      });
    }

    const token = authHeader.substring(7); // ตัด 'Bearer ' ออก
    const jwtSecret = process.env.JWT_SECRET || 'your-secret-key';

    // Verify token
    let decoded;
    try {
      decoded = jwt.verify(token, jwtSecret);
    } catch (jwtError) {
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

    // ค้นหาผู้ใช้และเพิ่มใน req
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'ไม่พบผู้ใช้ในระบบ'
      });
    }

    // เพิ่มข้อมูล user ใน req สำหรับใช้ใน controller
    req.user = user;
    req.userId = decoded.userId;
    next();
  } catch (error) {
    console.error('Error in authMiddleware:', error);
    return res.status(500).json({
      success: false,
      message: 'เกิดข้อผิดพลาดในการตรวจสอบสิทธิ์'
    });
  }
};

module.exports = authMiddleware;

