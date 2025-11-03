/**
 * User Controller
 */

const userService = require('../services/userService');

class UserController {
    /**
     * สร้างผู้ใช้ใหม่
     */
    async createUser(req, res) {
        try {
            const { username, password, email, currency, language } = req.body;
            
            if (!username || !password || !email) {
                return res.status(400).json({
                    success: false,
                    message: 'username, password, and email are required'
                });
            }
            
            const result = await userService.createUser({
                username,
                password,
                email,
                currency,
                language
            });
            
            if (result.success) {
                return res.status(result.status || 201).json({
                    success: true,
                    data: result.data,
                    message: 'User created successfully'
                });
            } else {
                return res.status(result.status || 400).json({
                    success: false,
                    error: result.error,
                    message: result.message
                });
            }
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message,
                message: 'Internal server error'
            });
        }
    }

    /**
     * ดึงข้อมูลผู้ใช้
     */
    async getUser(req, res) {
        try {
            const { userId } = req.params;
            
            const result = await userService.getUser(userId);
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'User retrieved successfully'
                });
            } else {
                return res.status(result.status || 404).json({
                    success: false,
                    error: result.error,
                    message: result.message
                });
            }
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message,
                message: 'Internal server error'
            });
        }
    }

    /**
     * อัพเดทข้อมูลผู้ใช้
     */
    async updateUser(req, res) {
        try {
            const { userId } = req.params;
            const data = req.body;
            
            const result = await userService.updateUser(userId, data);
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'User updated successfully'
                });
            } else {
                return res.status(result.status || 400).json({
                    success: false,
                    error: result.error,
                    message: result.message
                });
            }
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message,
                message: 'Internal server error'
            });
        }
    }

    /**
     * ลบผู้ใช้
     */
    async deleteUser(req, res) {
        try {
            const { userId } = req.params;
            
            const result = await userService.deleteUser(userId);
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'User deleted successfully'
                });
            } else {
                return res.status(result.status || 400).json({
                    success: false,
                    error: result.error,
                    message: result.message
                });
            }
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message,
                message: 'Internal server error'
            });
        }
    }

    /**
     * เข้าสู่ระบบ
     */
    async login(req, res) {
        try {
            const { username, password } = req.body;
            
            if (!username || !password) {
                return res.status(400).json({
                    success: false,
                    message: 'username and password are required'
                });
            }
            
            const result = await userService.login({ username, password });
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Login successful'
                });
            } else {
                return res.status(result.status || 401).json({
                    success: false,
                    error: result.error,
                    message: result.message
                });
            }
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message,
                message: 'Internal server error'
            });
        }
    }

    /**
     * ออกจากระบบ
     */
    async logout(req, res) {
        try {
            const { userId } = req.params;
            
            const result = await userService.logout(userId);
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Logout successful'
                });
            } else {
                return res.status(result.status || 400).json({
                    success: false,
                    error: result.error,
                    message: result.message
                });
            }
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message,
                message: 'Internal server error'
            });
        }
    }

    /**
     * ดึงรายการผู้ใช้ทั้งหมด
     */
    async getUsers(req, res) {
        try {
            const { limit, offset, search } = req.query;
            
            const result = await userService.getUsers({ limit, offset, search });
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'Users retrieved successfully'
                });
            } else {
                return res.status(result.status || 400).json({
                    success: false,
                    error: result.error,
                    message: result.message
                });
            }
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message,
                message: 'Internal server error'
            });
        }
    }

    /**
     * ตรวจสอบสถานะผู้ใช้
     */
    async getUserStatus(req, res) {
        try {
            const { userId } = req.params;
            
            const result = await userService.getUserStatus(userId);
            
            if (result.success) {
                return res.status(result.status || 200).json({
                    success: true,
                    data: result.data,
                    message: 'User status retrieved successfully'
                });
            } else {
                return res.status(result.status || 404).json({
                    success: false,
                    error: result.error,
                    message: result.message
                });
            }
        } catch (error) {
            return res.status(500).json({
                success: false,
                error: error.message,
                message: 'Internal server error'
            });
        }
    }
}

module.exports = new UserController();

