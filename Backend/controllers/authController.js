const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const User = require('../models/User');

const authController = {
    // POST /api/auth/login - User login with JWT token creation
    login: async (req, res) => {
        try {
            // Debug: Log request headers and raw body
            console.log("--------------------------------");
            console.log("🔐 Login request received");
            console.log("Content-Type:", req.headers['content-type']);
            console.log("Method:", req.method);
            console.log("Body:", req.body);
            console.log("Body type:", typeof req.body);
            console.log("Body keys:", Object.keys(req.body || {}));
            console.log("Raw headers:", JSON.stringify(req.headers, null, 2));
            console.log("--------------------------------");

            const { username, password } = req.body;


            // ตรวจสอบข้อมูลที่จำเป็น
            if (!username || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'กรุณากรอก username และ password ****123456'
                });
            }

            // ค้นหาผู้ใช้ (ใช้ .lean() เพื่อให้ได้ plain object จาก MongoDB โดยตรง)
            const user = await User.findOne({ username }).lean();
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'ไม่พบผู้ใช้ในระบบ'
                });
            }

            // Debug: แสดงข้อมูล user ที่พบ
            console.log('👤 User found:', {
                username: user.username,
                hasPassword: !!user.password,
                passwordType: typeof user.password,
                passwordLength: user.password ? user.password.length : 0,
                passwordPreview: user.password ? user.password.substring(0, 20) + '...' : 'null',
                allFields: Object.keys(user)
            });

            // ตรวจสอบรหัสผ่าน (ใช้ bcrypt สำหรับ password ที่เป็น hash)
            let isPasswordValid = false;

            if (!user.password) {
                console.error('❌ User found but no password field:', {
                    username: user.username,
                    userId: user._id,
                    availableFields: Object.keys(user)
                });
                return res.status(401).json({
                    success: false,
                    message: 'ไม่พบรหัสผ่านในระบบ'
                });
            }

            // ตรวจสอบว่า password เป็น bcrypt hash หรือไม่
            const isBcryptHash = /^\$2[ayb]\$\d{2}\$/.test(user.password);

            if (isBcryptHash) {
                // ใช้ bcrypt.compare() สำหรับ password ที่เป็น hash
                isPasswordValid = await bcrypt.compare(password, user.password);
            } else {
                // สำหรับ password ที่เป็น plaintext (backward compatibility)
                // ⚠️ ควรแก้ไขให้ hash password ทั้งหมดในอนาคต
                isPasswordValid = user.password === password;
            }

            if (!isPasswordValid) {
                return res.status(401).json({
                    success: false,
                    message: 'รหัสผ่านไม่ถูกต้อง'
                });
            }

            // สร้าง JWT token
            const payload = {
                userId: user._id.toString(),
                username: user.username,
                gameId: 'mglotto',
                metadata: {
                    game_id: 'mglotto'
                }
            };

            // JWT expires in 24 hours
            const token = jwt.sign(payload, process.env.JWT_SECRET || 'your-secret-key', {
                expiresIn: '24h' // เปลี่ยนจาก 5 นาที เป็น 24 ชั่วโมง
            });

            console.log(`✅ User ${username} logged in successfully`);

            res.json({
                success: true,
                message: 'เข้าสู่ระบบสำเร็จ',
                token: token,
                user: {
                    id: user._id,
                    username: user.username,
                    name: user.name,
                    remainCredit: user.remainCredit || 0,
                    totalCredit: user.totalCredit || 0,
                    usedCredit: user.usedCredit || 0
                }
            });

        } catch (error) {
            console.error('Error in login:', error);
            res.status(500).json({
                success: false,
                message: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ'
            });
        }
    },

    // POST /api/auth/verify - Verify JWT token
    verify: async (req, res) => {
        try {
            const { token } = req.body;

            if (!token) {
                return res.status(400).json({
                    success: false,
                    message: 'ไม่พบ token'
                });
            }

            // ตรวจสอบ JWT token
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');

            // ค้นหาผู้ใช้
            const user = await User.findById(decoded.userId);
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'ไม่พบผู้ใช้'
                });
            }

            res.json({
                success: true,
                message: 'Token ถูกต้อง',
                user: {
                    id: user._id,
                    username: user.username,
                    name: user.name,
                    remainCredit: user.remainCredit || 0,
                    totalCredit: user.totalCredit || 0,
                    usedCredit: user.usedCredit || 0
                }
            });

        } catch (error) {
            console.error('Error in verify:', error);
            res.status(401).json({
                success: false,
                message: 'Token ไม่ถูกต้องหรือหมดอายุ'
            });
        }
    },

    // POST /api/auth/refresh - Refresh JWT token
    refresh: async (req, res) => {
        try {
            const { token } = req.body;

            if (!token) {
                return res.status(400).json({
                    success: false,
                    message: 'ไม่พบ token'
                });
            }

            // ตรวจสอบ JWT token
            const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');

            // ค้นหาผู้ใช้
            const user = await User.findById(decoded.userId);
            if (!user) {
                return res.status(401).json({
                    success: false,
                    message: 'ไม่พบผู้ใช้'
                });
            }

            // สร้าง JWT token ใหม่
            const payload = {
                userId: user._id.toString(),
                username: user.username,
                gameId: 'mglotto',
                metadata: {
                    game_id: 'mglotto'
                }
            };

            // JWT expires in 24 hours
            const newToken = jwt.sign(payload, process.env.JWT_SECRET || 'your-secret-key', {
                expiresIn: '24h'
            });

            res.json({
                success: true,
                message: 'Token ถูก refresh สำเร็จ',
                token: newToken,
                user: {
                    id: user._id,
                    username: user.username,
                    name: user.name,
                    remainCredit: user.remainCredit || 0,
                    totalCredit: user.totalCredit || 0,
                    usedCredit: user.usedCredit || 0
                }
            });

        } catch (error) {
            console.error('Error in refresh:', error);
            res.status(401).json({
                success: false,
                message: 'Token ไม่ถูกต้องหรือหมดอายุ'
            });
        }
    }
};

module.exports = authController;



