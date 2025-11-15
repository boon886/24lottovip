const mongoose = require('mongoose');

// Casino Categories Schema สำหรับเก็บข้อมูลหมวดหมู่เกมคาสิโน
const casinoCategoriesSchema = new mongoose.Schema({
    productId: {
        type: String,
        required: true,
        trim: true
    },
    type: {
        type: String,
        enum: ['egame', 'livecasino', 'sport', 'cardgame']
        // index จะถูกสร้างใน schema.index() ด้านล่าง (ไม่ใช้ index: true เพื่อหลีกเลี่ยง duplicate)
    },
    status: {
        type: String,
        default: 'active'
        // index จะถูกสร้างใน schema.index() ด้านล่าง (ไม่ใช้ index: true เพื่อหลีกเลี่ยง duplicate)
    },
    data: {
        games: [{
            name: {
                type: String,
                required: true,
                trim: true
            },
            category: {
                type: String,
                required: true,
                trim: true
            },
            type: {
                type: String,
                required: true,
                enum: ['SLOT', 'FISHING', 'ARCADE', 'TABLE', 'LIVE'],
                trim: true
            },
            code: {
                type: String,
                required: true,
                trim: true
            },
            img: {
                type: String,
                required: true,
                trim: true
            },
            rank: {
                type: Number,
                required: true,
                min: 1
            }
        }]
    }
}, {
    collection: 'casino_categorie', // ใช้ชื่อ collection ที่มีอยู่จริงในฐานข้อมูล
    strict: false, // อนุญาตให้มี fields อื่นๆ ที่ไม่ได้กำหนดใน schema
    timestamps: true // ใช้ timestamps อัตโนมัติ
});

// Index สำหรับการค้นหาที่เร็วขึ้น
casinoCategoriesSchema.index({ productId: 1 });
casinoCategoriesSchema.index({ type: 1 });
casinoCategoriesSchema.index({ status: 1 });
casinoCategoriesSchema.index({ type: 1, status: 1 }); // Compound index
casinoCategoriesSchema.index({ 'data.games.category': 1 });
casinoCategoriesSchema.index({ 'data.games.type': 1 });
casinoCategoriesSchema.index({ 'data.games.code': 1 });
casinoCategoriesSchema.index({ 'data.games.rank': 1 });

// สร้าง Model
const CasinoCategory = mongoose.model('CasinoCategory', casinoCategoriesSchema);

module.exports = CasinoCategory;

