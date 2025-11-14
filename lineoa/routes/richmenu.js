const express = require('express');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const config = require('../config');

const router = express.Router();

/**
 * สร้าง Rich Menu และอัปโหลดรูปภาพไปยัง LINE
 */
async function handleCreateRichMenu(req, res) {
    try {
        console.log('🎨 เริ่มสร้าง Rich Menu...');

        // ตรวจสอบ channel access token
        if (!config.line.channelAccessToken) {
            return res.status(400).json({
                success: false,
                error: 'Channel Access Token ไม่ได้ถูกตั้งค่า'
            });
        }

        // อ่านไฟล์รูปภาพ rich menu
        const imagePath = path.join(__dirname, '..', 'public', 'richmenu', 'rishmenu_v2-3.png');

        if (!fs.existsSync(imagePath)) {
            return res.status(404).json({
                success: false,
                error: `ไม่พบไฟล์รูปภาพ: ${imagePath}`
            });
        }

        // กำหนด bounds แบบ 4 คอลัมน์ 3 แถว โดยมีปุ่มกลางแถว 1 และ 3 กิน 2 คอลัมน์
        const COL_WIDTH = Math.floor(2500 / 4); // ~625
        const ROW_HEIGHT = Math.floor(1686 / 3); // 562
        const colX = [0, COL_WIDTH, COL_WIDTH * 2, COL_WIDTH * 3];
        const rowY = [0, ROW_HEIGHT, ROW_HEIGHT * 2];
        const span2Width = COL_WIDTH * 2;

        const richMenu = {
            size: { width: 2500, height: 1686 },
            selected: false,
            name: 'Ultra7 Rich Menu v2',
            chatBarText: 'เมนูหลัก',
            areas: [
                // แถว 1: 1, 2-3, 4
                { bounds: { x: colX[0], y: rowY[0], width: COL_WIDTH, height: ROW_HEIGHT }, action: { type: 'postback', label: 'ซื้อหวย', data: 'action_bet_lottery', displayText: 'แทงหวย' } },
                { bounds: { x: colX[1], y: rowY[0], width: span2Width, height: ROW_HEIGHT }, action: { type: 'postback', label: 'ซื้อหวยกับแอดมิน', data: 'call_admin', displayText: 'ซื้อหวยกับแอดมิน' } },
                { bounds: { x: colX[3], y: rowY[0], width: COL_WIDTH, height: ROW_HEIGHT }, action: { type: 'postback', label: 'ฝากเงิน', data: 'action_deposit', displayText: 'ฝากเงิน' } },

                // แถว 2: 1,2,3,4
                { bounds: { x: colX[0], y: rowY[1], width: COL_WIDTH, height: ROW_HEIGHT }, action: { type: 'postback', label: 'สล๊อต', data: 'action_casino', displayText: 'สล๊อต' } },
                { bounds: { x: colX[1], y: rowY[1], width: COL_WIDTH, height: ROW_HEIGHT }, action: { type: 'postback', label: 'คาสิโน', data: 'action_bet_casino', displayText: 'คาสิโน' } },
                { bounds: { x: colX[2], y: rowY[1], width: COL_WIDTH, height: ROW_HEIGHT }, action: { type: 'postback', label: 'บิลหวย', data: 'action_bill', displayText: 'บิลหวย' } },
                { bounds: { x: colX[3], y: rowY[1], width: COL_WIDTH, height: ROW_HEIGHT }, action: { type: 'postback', label: 'ถอนเงิน', data: 'action_withdraw', displayText: 'ถอนเงิน' } },

                // แถว 3: 1, 2-3, 4
                { bounds: { x: colX[0], y: rowY[2], width: COL_WIDTH, height: ROW_HEIGHT }, action: { type: 'postback', label: 'กีฬา', data: 'action_bet_football', displayText: 'กีฬา' } },
                { bounds: { x: colX[1], y: rowY[2], width: span2Width, height: ROW_HEIGHT }, action: { type: 'postback', label: 'ไลน์สำรอง', data: 'action_games', displayText: 'ไลน์สำรอง' } },
                { bounds: { x: colX[3], y: rowY[2], width: COL_WIDTH, height: ROW_HEIGHT }, action: { type: 'postback', label: 'เช็คยอด', data: 'action_check_balance', displayText: 'เช็คยอด' } },
            ]
        };

        // ขั้นตอนที่ 1: สร้าง Rich Menu object ใน LINE
        console.log('📝 สร้าง Rich Menu object...');
        const createRichMenuUrl = 'https://api.line.me/v2/bot/richmenu';
        const createResponse = await axios.post(createRichMenuUrl, richMenu, {
            headers: {
                'Authorization': `Bearer ${config.line.channelAccessToken}`,
                'Content-Type': 'application/json'
            }
        });

        const richMenuId = createResponse.data.richMenuId;
        console.log('✅ สร้าง Rich Menu สำเร็จ, ID:', richMenuId);

        // ขั้นตอนที่ 2: อัปโหลดรูปภาพ Rich Menu
        console.log('📤 อัปโหลดรูปภาพ Rich Menu...');
        const uploadImageUrl = `https://api-data.line.me/v2/bot/richmenu/${richMenuId}/content`;

        // ตรวจสอบขนาดไฟล์ก่อน
        const imageStats = fs.statSync(imagePath);
        const fileSizeInMB = imageStats.size / (1024 * 1024);
        console.log(`📊 ขนาดไฟล์: ${fileSizeInMB.toFixed(2)} MB (${imageStats.size} bytes)`);

        // LINE API จำกัดขนาดไฟล์ไม่เกิน 1 MB
        if (imageStats.size > 1 * 1024 * 1024) {
            return res.status(400).json({
                success: false,
                error: 'ขนาดไฟล์รูปภาพใหญ่เกินไป',
                details: {
                    fileSize: imageStats.size,
                    fileSizeMB: fileSizeInMB.toFixed(2),
                    maxSize: '1 MB',
                    suggestion: 'กรุณาลดขนาดไฟล์รูปภาพให้ไม่เกิน 1 MB หรือแปลงเป็น JPEG'
                }
            });
        }

        // อ่านไฟล์เป็น binary buffer
        console.log('📤 อ่านไฟล์รูปภาพ...');
        const imageBuffer = fs.readFileSync(imagePath);

        // กำหนด content type ตามนามสกุลไฟล์
        let contentType = 'image/png';
        if (imagePath.toLowerCase().endsWith('.jpg') || imagePath.toLowerCase().endsWith('.jpeg')) {
            contentType = 'image/jpeg';
        }

        // อัปโหลดรูปภาพโดยส่ง binary data โดยตรง
        console.log('📤 กำลังอัปโหลดไปยัง LINE API (binary data)...');
        console.log(`   Content-Type: ${contentType}`);
        console.log(`   File Size: ${imageStats.size} bytes`);

        const uploadResponse = await axios.post(uploadImageUrl, imageBuffer, {
            headers: {
                'Authorization': `Bearer ${config.line.channelAccessToken}`,
                'Content-Type': contentType,
                'Content-Length': imageStats.size.toString()
            },
            maxContentLength: 10 * 1024 * 1024, // 10 MB
            maxBodyLength: 10 * 1024 * 1024,   // 10 MB
            timeout: 30000 // 30 วินาที
        });

        console.log('✅ อัปโหลดรูปภาพสำเร็จ');

        // ขั้นตอนที่ 3: Set Rich Menu เป็น default (ลิงก์กับ channel)
        console.log('🔗 ลิงก์ Rich Menu กับ Channel...');
        const setDefaultUrl = 'https://api.line.me/v2/bot/user/all/richmenu/' + richMenuId;
        await axios.post(setDefaultUrl, {}, {
            headers: {
                'Authorization': `Bearer ${config.line.channelAccessToken}`,
                'Content-Type': 'application/json'
            }
        });

        console.log('✅ Set Rich Menu เป็น default สำเร็จ');

        // ส่งผลลัพธ์กลับ
        res.json({
            success: true,
            message: 'สร้างและติดตั้ง Rich Menu สำเร็จ',
            data: {
                richMenuId: richMenuId,
                imagePath: imagePath,
                imageSize: imageStats.size,
                richMenu: richMenu
            }
        });

    } catch (error) {
        console.error('❌ Error creating rich menu:', error);
        console.error('Error details:', error.response?.data || error.message);
        console.error('Error status:', error.response?.status);
        console.error('Error headers:', error.response?.headers);

        // จัดการ error 413 โดยเฉพาะ
        if (error.response?.status === 413 || error.message?.includes('413')) {
            return res.status(413).json({
                success: false,
                error: 'ขนาดไฟล์รูปภาพใหญ่เกินไป',
                details: {
                    status: 413,
                    message: 'Request Entity Too Large',
                    suggestion: [
                        '1. ลดขนาดไฟล์รูปภาพให้ไม่เกิน 1 MB',
                        '2. แปลงเป็น JPEG แทน PNG (ขนาดเล็กกว่า)',
                        '3. ลดความละเอียดรูปภาพ (resize)',
                        '4. ใช้เครื่องมือ compress รูปภาพเช่น TinyPNG'
                    ],
                    maxSize: '1 MB (1,048,576 bytes)',
                    lineApiLimit: 'LINE Rich Menu API จำกัดขนาดไฟล์ไม่เกิน 1 MB'
                }
            });
        }

        // จัดการ error อื่นๆ
        const statusCode = error.response?.status || 500;
        res.status(statusCode).json({
            success: false,
            error: error.response?.data?.message || error.message,
            details: {
                status: error.response?.status,
                data: error.response?.data,
                stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
            }
        });
    }
}

// GET และ POST สำหรับสร้าง Rich Menu
router.get('/create', handleCreateRichMenu);
router.post('/create', handleCreateRichMenu);

/**
 * แสดงรายการ Rich Menu ทั้งหมด
 */
router.get('/list', async (req, res) => {
    try {
        const listUrl = 'https://api.line.me/v2/bot/richmenu/list';
        const response = await axios.get(listUrl, {
            headers: {
                'Authorization': `Bearer ${config.line.channelAccessToken}`
            }
        });

        res.json({
            success: true,
            data: response.data
        });
    } catch (error) {
        console.error('❌ Error listing rich menus:', error);
        res.status(500).json({
            success: false,
            error: error.response?.data?.message || error.message
        });
    }
});

/**
 * ดึงข้อมูล Rich Menu ตาม ID
 */
router.get('/:richMenuId', async (req, res) => {
    try {
        const { richMenuId } = req.params;
        const getUrl = `https://api.line.me/v2/bot/richmenu/${richMenuId}`;

        const response = await axios.get(getUrl, {
            headers: {
                'Authorization': `Bearer ${config.line.channelAccessToken}`
            }
        });

        res.json({
            success: true,
            data: response.data
        });
    } catch (error) {
        console.error('❌ Error getting rich menu:', error);
        res.status(500).json({
            success: false,
            error: error.response?.data?.message || error.message
        });
    }
});

/**
 * ลบ Rich Menu
 */
router.delete('/:richMenuId', async (req, res) => {
    try {
        const { richMenuId } = req.params;
        const deleteUrl = `https://api.line.me/v2/bot/richmenu/${richMenuId}`;

        await axios.delete(deleteUrl, {
            headers: {
                'Authorization': `Bearer ${config.line.channelAccessToken}`
            }
        });

        res.json({
            success: true,
            message: `ลบ Rich Menu ${richMenuId} สำเร็จ`
        });
    } catch (error) {
        console.error('❌ Error deleting rich menu:', error);
        res.status(500).json({
            success: false,
            error: error.response?.data?.message || error.message
        });
    }
});

/**
 * แก้ไข bounds ของ Rich Menu (สำหรับปรับแต่งตำแหน่งปุ่ม)
 */
router.post('/update-bounds', async (req, res) => {
    try {
        const { richMenuId, areas } = req.body;

        if (!richMenuId || !areas) {
            return res.status(400).json({
                success: false,
                error: 'ต้องระบุ richMenuId และ areas'
            });
        }

        // ดึงข้อมูล Rich Menu เดิม
        const getUrl = `https://api.line.me/v2/bot/richmenu/${richMenuId}`;
        const getResponse = await axios.get(getUrl, {
            headers: {
                'Authorization': `Bearer ${config.line.channelAccessToken}`
            }
        });

        const currentRichMenu = getResponse.data;

        // สร้าง Rich Menu ใหม่พร้อม bounds ที่แก้ไข
        const updatedRichMenu = {
            size: currentRichMenu.size,
            selected: currentRichMenu.selected || false,
            name: currentRichMenu.name,
            chatBarText: currentRichMenu.chatBarText,
            areas: areas
        };

        // สร้าง Rich Menu ใหม่
        const createUrl = 'https://api.line.me/v2/bot/richmenu';
        const createResponse = await axios.post(createUrl, updatedRichMenu, {
            headers: {
                'Authorization': `Bearer ${config.line.channelAccessToken}`,
                'Content-Type': 'application/json'
            }
        });

        const newRichMenuId = createResponse.data.richMenuId;

        res.json({
            success: true,
            message: 'สร้าง Rich Menu ใหม่พร้อม bounds ที่แก้ไขสำเร็จ',
            data: {
                oldRichMenuId: richMenuId,
                newRichMenuId: newRichMenuId,
                richMenu: updatedRichMenu
            }
        });
    } catch (error) {
        console.error('❌ Error updating rich menu bounds:', error);
        res.status(500).json({
            success: false,
            error: error.response?.data?.message || error.message
        });
    }
});

module.exports = router;

