/**
 * User Service สำหรับจัดการข้อมูลผู้ใช้
 */

const apiClient = require('./apiClient');

class UserService {
    /**
     * สร้างผู้ใช้ใหม่
     * @param {Object} data - { username, password, email, currency, language }
     */
    async createUser(data) {
        const {
            username,
            password,
            email,
            currency = 'THB',
            language = 'th'
        } = data;

        const requestData = {
            username,
            password,
            email,
            currency,
            language
        };

        return await apiClient.post('/users', requestData);
    }

    /**
     * ดึงข้อมูลผู้ใช้
     * @param {string} userId - User ID
     */
    async getUser(userId) {
        return await apiClient.get(`/users/${userId}`);
    }

    /**
     * อัพเดทข้อมูลผู้ใช้
     * @param {string} userId - User ID
     * @param {Object} data - ข้อมูลที่ต้องการอัพเดท
     */
    async updateUser(userId, data) {
        return await apiClient.put(`/users/${userId}`, data);
    }

    /**
     * ลบผู้ใช้
     * @param {string} userId - User ID
     */
    async deleteUser(userId) {
        return await apiClient.delete(`/users/${userId}`);
    }

    /**
     * เข้าสู่ระบบ
     * @param {Object} credentials - { username, password }
     */
    async login(credentials) {
        const { username, password } = credentials;
        return await apiClient.post('/users/login', { username, password });
    }

    /**
     * ออกจากระบบ
     * @param {string} userId - User ID
     */
    async logout(userId) {
        return await apiClient.post(`/users/${userId}/logout`);
    }

    /**
     * ดึงรายการผู้ใช้ทั้งหมด
     * @param {Object} params - { limit, offset, search }
     */
    async getUsers(params = {}) {
        return await apiClient.get('/users', params);
    }

    /**
     * ตรวจสอบสถานะผู้ใช้
     * @param {string} userId - User ID
     */
    async getUserStatus(userId) {
        return await apiClient.get(`/users/${userId}/status`);
    }
}

module.exports = new UserService();

