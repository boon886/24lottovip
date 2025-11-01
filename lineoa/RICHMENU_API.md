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
4. **สำคัญ**: ตรวจสอบขนาดไฟล์ต้องไม่เกิน **1 MB** (LINE API จำกัด)

**ตรวจสอบขนาดไฟล์:**
```bash
# ใช้ script ที่เตรียมไว้
npm run check-image

# หรือตรวจสอบเอง
node check-richmenu-image.js
```

**ถ้าไฟล์ใหญ่เกิน 1 MB:**
- ใช้ [TinyPNG](https://tinypng.com/) ลดขนาดไฟล์
- แปลงเป็น JPEG แทน PNG (Quality 80-85%)
- ลดความละเอียด (resize) ถ้าไม่จำเป็น

### ขั้นตอนที่ 2: ปรับแต่ง Bounds

แก้ไขไฟล์ `server.js` ในส่วน `handleCreateRichMenu()` function:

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

#### 🔹 สำหรับ Local Development:

**ใช้ cURL:**
```bash
# GET request (ง่ายที่สุด)
curl http://localhost:3000/api/richmenu/create

# หรือ POST request
curl -X POST http://localhost:3000/api/richmenu/create
```

**ใช้ Browser:**
```
http://localhost:3000/api/richmenu/create
```

#### 🔹 สำหรับ Dokploy (Production):

**ใช้ cURL:**
```bash
# GET request (ง่ายที่สุด)
curl https://lineoa.ultra7.uk/api/richmenu/create

# หรือ POST request
curl -X POST https://lineoa.ultra7.uk/api/richmenu/create
```

**ใช้ Browser:**
```
https://lineoa.ultra7.uk/api/richmenu/create
```

**ใช้ Postman หรือ HTTP Client:**
- Method: `GET` หรือ `POST` (รองรับทั้งสองแบบ)
- URL: `https://lineoa.ultra7.uk/api/richmenu/create`
- Headers: ไม่ต้องระบุ (ใช้ GET ได้เลย)

### ขั้นตอนที่ 4: ทดสอบ

1. เปิด LINE App
2. ไปที่ Official Account ของคุณ
3. ตรวจสอบว่า Rich Menu แสดงผลที่ด้านล่างของหน้าจอ
4. กดที่ปุ่มต่างๆ เพื่อทดสอบว่า postback event ทำงานถูกต้อง

## 🌐 การใช้งานบน Dokploy

### ตรวจสอบ Domain

จากไฟล์ `dokploy-configs/docker-compose.lineoa.yml`:
- **Domain**: `lineoa.ultra7.uk`
- **Port**: `3000` (internal)
- **Health Check**: `https://lineoa.ultra7.uk/health`

### เรียก API ผ่าน Browser (ง่ายที่สุด)

1. เปิด Browser ไปที่:
   ```
   https://lineoa.ultra7.uk/api/richmenu/create
   ```

2. รอให้ API ทำงานเสร็จ (อาจใช้เวลาสักครู่)

3. ดูผลลัพธ์ใน Browser หรือดู logs ใน Dokploy Dashboard

### เรียก API ผ่าน Dokploy Terminal

1. เข้า Dokploy Dashboard
2. ไปที่ **Terminal** หรือ **Execute Command**
3. รันคำสั่ง:
   ```bash
   curl https://lineoa.ultra7.uk/api/richmenu/create
   ```

### เรียก API ผ่าน cURL จากเครื่อง Local

```bash
# GET request (แนะนำ - ง่ายที่สุด)
curl https://lineoa.ultra7.uk/api/richmenu/create

# POST request
curl -X POST https://lineoa.ultra7.uk/api/richmenu/create

# ดูผลลัพธ์แบบละเอียด
curl -v https://lineoa.ultra7.uk/api/richmenu/create
```

### ตรวจสอบ Logs ใน Dokploy

1. เข้า Dokploy Dashboard
2. เลือก Project **ultra7-lineoa**
3. ไปที่แท็บ **Logs**
4. ดู logs เพื่อตรวจสอบว่าสร้าง Rich Menu สำเร็จหรือไม่

### Troubleshooting

**ถ้าเรียก API ไม่ได้:**
1. ตรวจสอบว่า LINE OA service ทำงานอยู่ (ดูใน Dokploy Dashboard)
2. ตรวจสอบ domain `lineoa.ultra7.uk` ว่าเข้าถึงได้
3. ตรวจสอบ SSL certificate ว่าถูกต้อง
4. ดู logs เพื่อหาสาเหตุของ error

**ถ้า API ทำงานแต่ Rich Menu ไม่แสดง:**
1. ตรวจสอบ Channel Access Token ว่าถูกต้อง
2. ตรวจสอบ bounds ของแต่ละปุ่มว่าถูกต้อง
3. ตรวจสอบขนาดรูปภาพว่าตรงกับ bounds ที่กำหนด
4. ดู error response จาก LINE API ใน logs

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

