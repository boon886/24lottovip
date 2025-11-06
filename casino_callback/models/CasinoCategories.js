const mongoose = require('mongoose');

// Casino Categories Schema สำหรับเก็บข้อมูลหมวดหมู่เกมคาสิโน (ตามโครงสร้างจริงในฐานข้อมูล)
const casinoCategoriesSchema = new mongoose.Schema({
    productId: {
        type: String,
        required: true,
        trim: true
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
    collection: 'casino_categorie', // ใช้ชื่อ collection ที่มีอยู่จริงในฐานข้อมูล (ไม่มี s)
    timestamps: true // ใช้ timestamps อัตโนมัติ
});

// Index สำหรับการค้นหาที่เร็วขึ้น
casinoCategoriesSchema.index({ productId: 1 });
casinoCategoriesSchema.index({ 'data.games.category': 1 });
casinoCategoriesSchema.index({ 'data.games.type': 1 });
casinoCategoriesSchema.index({ 'data.games.code': 1 });
casinoCategoriesSchema.index({ 'data.games.rank': 1 });

// Compound index สำหรับการค้นหาที่ซับซ้อน
casinoCategoriesSchema.index({ productId: 1, 'data.games.category': 1 });
casinoCategoriesSchema.index({ productId: 1, 'data.games.type': 1 });

module.exports = mongoose.model('CasinoCategories', casinoCategoriesSchema);