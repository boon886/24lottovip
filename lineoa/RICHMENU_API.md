# 🎨 Rich Menu API Documentation

คู่มือการใช้งาน Rich Menu API สำหรับ LINE Official Account

## 📋 API Endpoints

### 1. สร้าง Rich Menu
**POST** `/api/richmenu/create`

สร้าง Rich Menu ใหม่พร้อมอัปโหลดรูปภาพและติดตั้งเป็น default

**Response:**
```json
{
  "success": true,
  "message": "สร้างและติดตั้ง Rich Menu สำเร็จ",
  "data": {
    "richMenuId": "richmenu-xxxxx",
    "imagePath": "/path/to/image.png",
    "imageSize": 12345,
    "richMenu": { ... }
  }
}
```

### 2. แสดงรายการ Rich Menu
**GET** `/api/richmenu/list`

แสดงรายการ Rich Menu ทั้งหมดใน channel

**Response:**
```json
{
  "success": true,
  "data": {
    "richmenus": [ ... ]
  }
}
```

### 3. ดึงข้อมูล Rich Menu ตาม ID
**GET** `/api/richmenu/:richMenuId`

ดึงข้อมูล Rich Menu เฉพาะ

### 4. ลบ Rich Menu
**DELETE** `/api/richmenu/:richMenuId`

ลบ Rich Menu ตาม ID

### 5. แก้ไข Bounds ของ Rich Menu
**POST** `/api/richmenu/update-bounds`

แก้ไข bounds (ตำแหน่ง) ของปุ่มต่างๆ ใน Rich Menu

**Request Body:**
```json
{
  "richMenuId": "richmenu-xxxxx",
  "areas": [
    {
      "bounds": {
        "x": 0,
        "y": 0,
        "width": 833,
        "height": 843
      },
      "action": {
        "type": "postback",
        "data": "action_bet_lottery",
        "displayText": "แทงหวย"
      }
    }
  ]
}
```

## 🎯 วิธีการใช้งาน

### ขั้นตอนที่ 1: เตรียมรูปภาพ Rich Menu

1. สร้างรูปภาพ Rich Menu ขนาด **2500x1686 px** (full) หรือ **2500x843 px** (half)
2. บันทึกรูปภาพไว้ที่ `public/richmenu/rishmenu_v2-1.png`
3. กำหนดกรอบพื้นที่ของแต่ละปุ่มให้ชัดเจนในรูปภาพ

### ขั้นตอนที่ 2: ปรับแต่ง Bounds

แก้ไขไฟล์ `server.js` ในส่วน `app.post('/api/richmenu/create')`:

```javascript
const richMenu = {
  size: {
    width: 2500,   // ขนาดความกว้างของรูปภาพ
    height: 1686   // ขนาดความสูงของรูปภาพ
  },
  areas: [
    {
      bounds: {
        x: 0,        // ตำแหน่ง X จากมุมซ้ายบน (pixel)
        y: 0,        // ตำแหน่ง Y จากมุมซ้ายบน (pixel)
        width: 833,  // ความกว้างของพื้นที่ปุ่ม (pixel)
        height: 843  // ความสูงของพื้นที่ปุ่ม (pixel)
      },
      action: {
        type: 'postback',
        data: 'action_bet_lottery',
        displayText: 'แทงหวย'
      }
    }
    // ... เพิ่มปุ่มอื่นๆ ตามต้องการ
  ]
};
```

**วิธีคำนวณ Bounds:**

1. เปิดรูปภาพในโปรแกรมแก้ไขภาพ (เช่น Photoshop, GIMP)
2. ดูตำแหน่งและขนาดของแต่ละกรอบปุ่ม
3. กำหนด bounds ตามตำแหน่งจริงในรูปภาพ:
   - `x`: ตำแหน่ง X ของมุมซ้ายบนของกรอบ
   - `y`: ตำแหน่ง Y ของมุมซ้ายบนของกรอบ
   - `width`: ความกว้างของกรอบ
   - `height`: ความสูงของกรอบ

### ขั้นตอนที่ 3: เรียก API

**ใช้ cURL:**
```bash
curl -X POST http://localhost:3000/api/richmenu/create
```

**ใช้ Postman หรือ HTTP Client:**
- Method: POST
- URL: `http://localhost:3000/api/richmenu/create`
- Headers: ไม่ต้อง (เป็น GET request)

### ขั้นตอนที่ 4: ทดสอบ

1. เปิด LINE App
2. ไปที่ Official Account ของคุณ
3. ตรวจสอบว่า Rich Menu แสดงผลที่ด้านล่างของหน้าจอ
4. กดที่ปุ่มต่างๆ เพื่อทดสอบว่า postback event ทำงานถูกต้อง

## 📐 ตัวอย่าง Bounds สำหรับ Rich Menu ขนาด 2500x1686 px

### แบ่งเป็น 6 ปุ่ม (3x2):

```javascript
// แถวที่ 1
{ x: 0, y: 0, width: 833, height: 843 }      // ปุ่มซ้ายบน
{ x: 834, y: 0, width: 832, height: 843 }    // ปุ่มกลางบน
{ x: 1667, y: 0, width: 833, height: 843 }    // ปุ่มขวาบน

// แถวที่ 2
{ x: 0, y: 844, width: 833, height: 842 }     // ปุ่มซ้ายล่าง
{ x: 834, y: 844, width: 832, height: 842 }  // ปุ่มกลางล่าง
{ x: 1667, y: 844, width: 833, height: 842 }  // ปุ่มขวาล่าง
```

### แบ่งเป็น 4 ปุ่ม (2x2):

```javascript
// แถวที่ 1
{ x: 0, y: 0, width: 1250, height: 843 }      // ปุ่มซ้ายบน
{ x: 1251, y: 0, width: 1249, height: 843 }    // ปุ่มขวาบน

// แถวที่ 2
{ x: 0, y: 844, width: 1250, height: 842 }    // ปุ่มซ้ายล่าง
{ x: 1251, y: 844, width: 1249, height: 842 } // ปุ่มขวาล่าง
```

## ⚠️ ข้อควรระวัง

1. **ขนาดรูปภาพ**: ต้องเป็นขนาดที่ LINE กำหนด (2500x1686 หรือ 2500x843)
2. **รูปแบบไฟล์**: PNG หรือ JPEG
3. **ขนาดไฟล์**: ไม่เกิน 1 MB
4. **Bounds**: ต้องไม่ซ้อนทับกัน และต้องอยู่ภายในขอบของรูปภาพ
5. **จำนวนปุ่ม**: สูงสุด 20 ปุ่มต่อ Rich Menu

## 🔧 Postback Actions

เมื่อผู้ใช้กดปุ่มใน Rich Menu ระบบจะส่ง postback event ตามที่กำหนด:

- `action_bet_lottery` → แสดงรายการหวย
- `action_check_bill` → ตรวจสอบบิลหวย
- `action_deposit` → ฝากเงิน
- `action_casino` → คาสิโน
- `action_bet_football` → แทงบอล
- `action_withdraw` → ถอนเงิน

## 📝 หมายเหตุ

- Rich Menu จะถูก set เป็น default ให้กับผู้ใช้ทุกคนที่เพิ่มเพื่อน
- สามารถมี Rich Menu ได้หลายตัว แต่มีแค่ตัวเดียวที่ active
- การแก้ไข Rich Menu ต้องลบและสร้างใหม่ (LINE API ไม่รองรับการแก้ไขโดยตรง)

