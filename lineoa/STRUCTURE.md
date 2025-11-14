# โครงสร้างโปรเจกต์ LINE OA

เอกสารนี้อธิบายโครงสร้างไฟล์ที่แยกออกมาเพื่อความสะดวกในการจัดการและเพิ่มฟังก์ชันใหม่

## โครงสร้างโฟลเดอร์

```
lineoa/
├── server.js                 # ไฟล์หลักสำหรับเริ่มต้น server
├── config.js                 # การตั้งค่าต่างๆ
├── database.js               # การเชื่อมต่อฐานข้อมูล
│
├── utils/                    # ฟังก์ชันช่วยเหลือ
│   ├── emoji.js             # ฟังก์ชันแปลงอีโมจิ
│   └── line.js              # ฟังก์ชัน LINE API helpers
│
├── messages/                 # ฟังก์ชันสร้าง Flex Messages
│   └── lotto.js             # Flex Messages สำหรับหวย
│
├── handlers/                 # จัดการ events จาก LINE
│   └── eventHandler.js      # ฟังก์ชันหลัก handleEvent
│
├── services/                 # Business logic
│   └── lottoService.js      # ฟังก์ชันที่เกี่ยวข้องกับหวย
│
└── routes/                   # Express routes
    ├── webhook.js           # Webhook endpoints
    ├── richmenu.js          # Rich Menu API endpoints
    └── health.js            # Health check endpoints
```

## รายละเอียดไฟล์

### `server.js`
ไฟล์หลักที่เริ่มต้น Express server และเชื่อมต่อฐานข้อมูล รวมถึงการตั้งค่า middleware และ routes

### `utils/emoji.js`
ฟังก์ชัน `normalizeEmoji()` สำหรับแปลงสตริงอีโมจิในรูปแบบต่างๆ (HTML entity, U+XXXX, \uXXXX, etc.) ให้เป็นยูนิโค้ดจริง

### `utils/line.js`
ฟังก์ชัน `sendLoadingIndicator()` สำหรับส่ง Typing Indicator ให้ผู้ใช้เห็นแอนิเมชัน loading

### `messages/lotto.js`
ฟังก์ชันสร้าง Flex Messages:
- `createLottoFlexMessage()` - สร้าง Flex Message แสดงรายการหวย
- `createLottoDetailFlexMessage()` - สร้าง Flex Message แสดงรายละเอียดหวย
- `createLottoSubCategoriesFlexMessage()` - สร้าง Flex Message แสดงหวยย่อย

### `handlers/eventHandler.js`
ฟังก์ชันหลัก `handleEvent()` ที่จัดการ events จาก LINE:
- `handleFollowEvent()` - จัดการเมื่อผู้ใช้เพิ่มเพื่อน
- `handlePostbackEvent()` - จัดการเมื่อผู้ใช้กดปุ่มหรือ action
- `handleTextMessage()` - จัดการข้อความ text

### `services/lottoService.js`
Business logic ที่เกี่ยวข้องกับหวย:
- `getLottoSubCategories()` - ดึงข้อมูลหวยย่อยจาก lottoCategory

### `routes/webhook.js`
Webhook endpoints:
- `POST /webhook` - Webhook endpoint หลัก (ใช้ LINE middleware)
- `POST /test-webhook` - Test endpoint (ไม่ใช้ signature)

### `routes/richmenu.js`
Rich Menu API endpoints:
- `GET/POST /api/richmenu/create` - สร้าง Rich Menu
- `GET /api/richmenu/list` - แสดงรายการ Rich Menu
- `GET /api/richmenu/:richMenuId` - ดึงข้อมูล Rich Menu ตาม ID
- `DELETE /api/richmenu/:richMenuId` - ลบ Rich Menu
- `POST /api/richmenu/update-bounds` - แก้ไข bounds ของ Rich Menu

### `routes/health.js`
Health check endpoints:
- `GET /` - ตรวจสอบสถานะ server
- `GET /health` - Health check พร้อมข้อมูลฐานข้อมูล

## วิธีเพิ่มฟังก์ชันใหม่

### เพิ่มคำสั่งใหม่ (Text Message)
แก้ไขไฟล์ `handlers/eventHandler.js` ในฟังก์ชัน `handleTextMessage()`:

```javascript
case 'คำสั่งใหม่':
    replyMessage = {
        type: 'text',
        text: 'ข้อความตอบกลับ'
    };
    break;
```

### เพิ่ม Flex Message ใหม่
สร้างไฟล์ใหม่ในโฟลเดอร์ `messages/` หรือเพิ่มฟังก์ชันในไฟล์ที่มีอยู่:

```javascript
// messages/custom.js
function createCustomFlexMessage(data) {
    return {
        type: 'flex',
        altText: 'Custom Message',
        contents: {
            // ... Flex Message structure
        }
    };
}

module.exports = { createCustomFlexMessage };
```

### เพิ่ม Route ใหม่
สร้างไฟล์ใหม่ในโฟลเดอร์ `routes/`:

```javascript
// routes/custom.js
const express = require('express');
const router = express.Router();

router.get('/custom', (req, res) => {
    res.json({ message: 'Custom route' });
});

module.exports = router;
```

แล้วเพิ่มใน `server.js`:

```javascript
const customRoutes = require('./routes/custom');
app.use('/api/custom', customRoutes);
```

### เพิ่ม Service ใหม่
สร้างไฟล์ใหม่ในโฟลเดอร์ `services/`:

```javascript
// services/customService.js
async function getCustomData() {
    // Business logic here
    return data;
}

module.exports = { getCustomData };
```

## ข้อดีของการแยกไฟล์

1. **จัดการง่าย** - แต่ละไฟล์มีหน้าที่ชัดเจน
2. **แก้ไขง่าย** - ไม่ต้องค้นหาโค้ดในไฟล์ใหญ่
3. **เพิ่มฟังก์ชันง่าย** - เพิ่มไฟล์ใหม่ได้โดยไม่กระทบไฟล์เดิม
4. **ทดสอบง่าย** - สามารถทดสอบแต่ละส่วนได้แยกกัน
5. **อ่านง่าย** - โครงสร้างชัดเจน เข้าใจง่าย

