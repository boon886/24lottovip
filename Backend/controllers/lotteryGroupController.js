const LotteryCategory = require('../models/LotteryCategory');

// Mapping สำหรับสีตามชื่อ category
const categoryColorMap = {
    'หวยรัฐบาล': { primary: '#F59E0B', background: '#FFFBEB' },
    'หวยหุ้น': { primary: '#10B981', background: '#F0FDF4' },
    'หวยฮานอย': { primary: '#3B82F6', background: '#EFF6FF' },
    'หวยยี่กี': { primary: '#EC4899', background: '#FDF2F8' },
    'หวยทั่วไป': { primary: '#10B981', background: '#F0FDF4' },
    'THAI_GOV': { primary: '#F59E0B', background: '#FFFBEB' },
    'STOCK': { primary: '#10B981', background: '#F0FDF4' },
    'HANOI': { primary: '#3B82F6', background: '#EFF6FF' },
    'YIKI': { primary: '#EC4899', background: '#FDF2F8' },
    'GENERAL': { primary: '#10B981', background: '#F0FDF4' }
};

// ฟังก์ชันสำหรับสร้าง code จากชื่อ
const generateCode = (name) => {
    if (typeof name === 'string') {
        return name.toUpperCase().replace(/\s+/g, '_').replace(/[^A-Z0-9_]/g, '');
    }
    // ถ้า name เป็น object {th, en} ใช้ th
    if (name?.th) {
        return name.th.toUpperCase().replace(/\s+/g, '_').replace(/[^A-Z0-9_]/g, '');
    }
    return 'UNKNOWN';
};

// ฟังก์ชันสำหรับดึงชื่อ (String)
const getName = (name) => {
    if (typeof name === 'string') {
        return name;
    }
    if (name?.th) {
        return name.th;
    }
    if (name?.en) {
        return name.en;
    }
    return 'ไม่ระบุชื่อ';
};

// ฟังก์ชันสำหรับดึงสี
const getColors = (name) => {
    const nameStr = getName(name);
    const code = generateCode(name);

    // ลองหาใน map ตามชื่อไทย
    if (categoryColorMap[nameStr]) {
        return categoryColorMap[nameStr];
    }

    // ลองหาใน map ตาม code
    if (categoryColorMap[code]) {
        return categoryColorMap[code];
    }

    // Default colors
    return { primary: '#10B981', background: '#F0FDF4' };
};

const lotteryGroupController = {
    // GET /api/lottery-groups - ดึงข้อมูลกลุ่มหวยทั้งหมดจาก lotto_categories
    getAllGroups: async (req, res) => {
        try {
            console.log('🔄 GET /api/lottery-groups - Fetching all lottery groups from lotto_categories');

            // ดึงข้อมูลจาก lotto_categories
            const categories = await LotteryCategory.find({})
                .sort({ sortOrder: 1 })
                .lean();

            console.log(`📊 Found ${categories.length} categories in database`);

            // แปลงข้อมูลให้ตรงกับรูปแบบที่ BettingInterface ต้องการ
            const groups = categories.map((category) => {
                const name = getName(category.name);
                const code = generateCode(category.name);
                const colors = getColors(category.name);

                return {
                    _id: category._id,
                    name: name,
                    code: code,
                    primaryColor: colors.primary,
                    backgroundColor: colors.background,
                    description: category.name?.en || name || 'ไม่มีคำอธิบาย',
                    sortOrder: category.sortOrder || 0,
                    itemsCount: category.items?.length || 0
                };
            });

            console.log(`✅ Converted ${groups.length} categories to lottery groups format`);

            return res.json({
                success: true,
                data: groups,
                message: `พบ ${groups.length} กลุ่มหวย`
            });
        } catch (error) {
            console.error('❌ Error fetching lottery groups:', error);
            return res.status(500).json({
                success: false,
                message: 'ไม่สามารถดึงข้อมูลกลุ่มหวยได้',
                error: error.message
            });
        }
    },

    // GET /api/lottery-groups/:id - ดึงข้อมูลกลุ่มหวยตาม ID
    getGroupById: async (req, res) => {
        try {
            const { id } = req.params;
            console.log(`🔄 GET /api/lottery-groups/${id} - Fetching lottery group`);

            const category = await LotteryCategory.findById(id).lean();

            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: 'ไม่พบกลุ่มหวยที่ต้องการ'
                });
            }

            const name = getName(category.name);
            const code = generateCode(category.name);
            const colors = getColors(category.name);

            const group = {
                _id: category._id,
                name: name,
                code: code,
                primaryColor: colors.primary,
                backgroundColor: colors.background,
                description: category.name?.en || name || 'ไม่มีคำอธิบาย',
                sortOrder: category.sortOrder || 0,
                itemsCount: category.items?.length || 0
            };

            return res.json({
                success: true,
                data: group
            });
        } catch (error) {
            console.error('❌ Error fetching lottery group:', error);
            return res.status(500).json({
                success: false,
                message: 'ไม่สามารถดึงข้อมูลกลุ่มหวยได้',
                error: error.message
            });
        }
    },

    // GET /api/lottery-groups/code/:code - ดึงข้อมูลกลุ่มหวยตาม code
    getGroupByCode: async (req, res) => {
        try {
            const { code } = req.params;
            console.log(`🔄 GET /api/lottery-groups/code/${code} - Fetching lottery group`);

            // ดึงข้อมูลทั้งหมดแล้วหาแบบ match code
            const categories = await LotteryCategory.find({}).lean();

            const foundCategory = categories.find(cat => {
                const catCode = generateCode(cat.name);
                return catCode === code.toUpperCase();
            });

            if (!foundCategory) {
                return res.status(404).json({
                    success: false,
                    message: 'ไม่พบกลุ่มหวยที่ต้องการ'
                });
            }

            const name = getName(foundCategory.name);
            const catCode = generateCode(foundCategory.name);
            const colors = getColors(foundCategory.name);

            const group = {
                _id: foundCategory._id,
                name: name,
                code: catCode,
                primaryColor: colors.primary,
                backgroundColor: colors.background,
                description: foundCategory.name?.en || name || 'ไม่มีคำอธิบาย',
                sortOrder: foundCategory.sortOrder || 0,
                itemsCount: foundCategory.items?.length || 0
            };

            return res.json({
                success: true,
                data: group
            });
        } catch (error) {
            console.error('❌ Error fetching lottery group by code:', error);
            return res.status(500).json({
                success: false,
                message: 'ไม่สามารถดึงข้อมูลกลุ่มหวยได้',
                error: error.message
            });
        }
    },

    // POST /api/lottery-groups - สร้างกลุ่มหวยใหม่ (ใช้กับ lotto_categories)
    createGroup: async (req, res) => {
        try {
            console.log('🔄 POST /api/lottery-groups - Creating lottery group');
            console.log('📥 Request body:', req.body);

            const { name, description, sortOrder } = req.body;

            if (!name) {
                return res.status(400).json({
                    success: false,
                    message: 'กรุณาระบุ name'
                });
            }

            // สร้าง category ใหม่ใน lotto_categories
            const category = new LotteryCategory({
                name: typeof name === 'string' ? { th: name, en: description || name } : name,
                sortOrder: sortOrder || 0,
                items: []
            });

            const savedCategory = await category.save();

            const nameStr = getName(savedCategory.name);
            const code = generateCode(savedCategory.name);
            const colors = getColors(savedCategory.name);

            const group = {
                _id: savedCategory._id,
                name: nameStr,
                code: code,
                primaryColor: colors.primary,
                backgroundColor: colors.background,
                description: savedCategory.name?.en || nameStr || 'ไม่มีคำอธิบาย',
                sortOrder: savedCategory.sortOrder || 0,
                itemsCount: 0
            };

            console.log('✅ Lottery group created:', savedCategory._id);

            return res.status(201).json({
                success: true,
                data: group,
                message: 'สร้างกลุ่มหวยสำเร็จ'
            });
        } catch (error) {
            console.error('❌ Error creating lottery group:', error);
            return res.status(500).json({
                success: false,
                message: 'ไม่สามารถสร้างกลุ่มหวยได้',
                error: error.message
            });
        }
    },

    // PUT /api/lottery-groups/:id - อัพเดทข้อมูลกลุ่มหวย
    updateGroup: async (req, res) => {
        try {
            const { id } = req.params;
            console.log(`🔄 PUT /api/lottery-groups/${id} - Updating lottery group`);

            const updateData = { ...req.body };

            // แปลง name ถ้าจำเป็น
            if (updateData.name && typeof updateData.name === 'string') {
                const existing = await LotteryCategory.findById(id);
                updateData.name = {
                    th: updateData.name,
                    en: updateData.description || updateData.name || existing?.name?.en || updateData.name
                };
            }

            const category = await LotteryCategory.findByIdAndUpdate(
                id,
                { $set: updateData },
                { new: true, runValidators: true }
            ).lean();

            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: 'ไม่พบกลุ่มหวยที่ต้องการ'
                });
            }

            const name = getName(category.name);
            const code = generateCode(category.name);
            const colors = getColors(category.name);

            const group = {
                _id: category._id,
                name: name,
                code: code,
                primaryColor: colors.primary,
                backgroundColor: colors.background,
                description: category.name?.en || name || 'ไม่มีคำอธิบาย',
                sortOrder: category.sortOrder || 0,
                itemsCount: category.items?.length || 0
            };

            console.log('✅ Lottery group updated:', category._id);

            return res.json({
                success: true,
                data: group,
                message: 'อัพเดทข้อมูลกลุ่มหวยสำเร็จ'
            });
        } catch (error) {
            console.error('❌ Error updating lottery group:', error);
            return res.status(500).json({
                success: false,
                message: 'ไม่สามารถอัพเดทข้อมูลกลุ่มหวยได้',
                error: error.message
            });
        }
    },

    // DELETE /api/lottery-groups/:id - ลบกลุ่มหวย
    deleteGroup: async (req, res) => {
        try {
            const { id } = req.params;
            console.log(`🔄 DELETE /api/lottery-groups/${id} - Deleting lottery group`);

            const category = await LotteryCategory.findByIdAndDelete(id);

            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: 'ไม่พบกลุ่มหวยที่ต้องการ'
                });
            }

            console.log('✅ Lottery group deleted:', category._id);

            return res.json({
                success: true,
                message: 'ลบกลุ่มหวยสำเร็จ'
            });
        } catch (error) {
            console.error('❌ Error deleting lottery group:', error);
            return res.status(500).json({
                success: false,
                message: 'ไม่สามารถลบกลุ่มหวยได้',
                error: error.message
            });
        }
    }
};

module.exports = lotteryGroupController;

