# Lottery Groups API Documentation

## สรุป

API endpoint สำหรับจัดการข้อมูลกลุ่มหวย (Lottery Groups) โดยดึงข้อมูลจาก collection `lotto_categories` ที่มีอยู่ในฐานข้อมูลแล้ว

## Endpoints

### 1. GET `/api/lottery-groups`
ดึงข้อมูลกลุ่มหวยทั้งหมดที่ active

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "name": "หวยรัฐบาล",
      "code": "THAI_GOV",
      "primaryColor": "#F59E0B",
      "backgroundColor": "#FFFBEB",
      "description": "หวยรัฐบาลไทย",
      "isActive": true,
      "sortOrder": 1
    }
  ],
  "message": "พบ 6 กลุ่มหวย"
}
```

### 2. GET `/api/lottery-groups/:id`
ดึงข้อมูลกลุ่มหวยตาม ID

### 3. GET `/api/lottery-groups/code/:code`
ดึงข้อมูลกลุ่มหวยตาม code (เช่น `THAI_GOV`)

### 4. POST `/api/lottery-groups`
สร้างกลุ่มหวยใหม่

**Request Body:**
```json
{
  "name": "หวยรัฐบาล",
  "code": "THAI_GOV",
  "primaryColor": "#F59E0B",
  "backgroundColor": "#FFFBEB",
  "description": "หวยรัฐบาลไทย",
  "sortOrder": 1
}
```

### 5. PUT `/api/lottery-groups/:id`
อัพเดทข้อมูลกลุ่มหวย

### 6. DELETE `/api/lottery-groups/:id`
ลบกลุ่มหวย (ลบจริงจาก lotto_categories)

## การติดตั้งและใช้งาน

### 1. ตรวจสอบข้อมูลในฐานข้อมูล

API จะดึงข้อมูลจาก collection `lotto_categories` ที่มีอยู่ในฐานข้อมูลแล้ว ไม่จำเป็นต้อง seed ข้อมูล

ข้อมูลจะถูกแปลงจากรูปแบบ `lotto_categories` เป็นรูปแบบที่ BettingInterface ต้องการโดยอัตโนมัติ:
- `name.th` → `name` (String)
- สร้าง `code` จากชื่ออัตโนมัติ
- แปลง `description` จาก `name.en`
- สีจะถูกกำหนดตาม mapping ของชื่อ category

### 2. Restart Backend Server

ให้ restart backend server เพื่อโหลด route ใหม่:

```bash
# ถ้าใช้ nodemon จะ restart อัตโนมัติ
# หรือ restart docker container
```

### 3. ตรวจสอบ API

ทดสอบ API endpoint:

```bash
curl http://localhost:4001/api/lottery-groups
```

หรือเปิดใน browser:
```
http://localhost:4001/api/lottery-groups
```

## ไฟล์ที่ถูกสร้าง

1. **Backend/controllers/lotteryGroupController.js** - Controller สำหรับจัดการ logic (ใช้ `LotteryCategory` model)
2. **Backend/routes/lotteryGroupRoutes.js** - Routes definitions
3. **Backend/app.js** - เพิ่ม route `/api/lottery-groups`

**หมายเหตุ:** API ใช้ข้อมูลจาก collection `lotto_categories` ที่มีอยู่แล้ว ไม่จำเป็นต้องสร้าง model หรือ seed ข้อมูลใหม่

## Schema Structure

### ข้อมูลในฐานข้อมูล (lotto_categories)
```javascript
{
  name: {
    th: String,
    en: String
  },
  sortOrder: Number,
  items: Array
}
```

### ข้อมูลที่ API คืนค่า (แปลงจาก lotto_categories)
```javascript
{
  _id: ObjectId,
  name: String, // จาก name.th
  code: String, // สร้างจาก name.th อัตโนมัติ
  primaryColor: String, // hex color ตาม category mapping
  backgroundColor: String, // hex color ตาม category mapping
  description: String, // จาก name.en
  sortOrder: Number,
  itemsCount: Number
}
```

## การใช้งานใน BettingInterface.vue

BettingInterface.vue ควรเรียกใช้ API จาก server ของตัวเอง:

```javascript
// แก้ไขจาก
const response = await $fetch("https://api.ultra7.uk/api/lottery-groups", {
  server: false,
});

// เป็น
const response = await $fetch("/api/lottery-groups", {
  server: false,
});
```

หรือถ้าต้องการเรียกจาก backend server โดยตรง:

```javascript
const response = await $fetch("http://localhost:4001/api/lottery-groups", {
  server: false,
});
```

## หมายเหตุ

- API จะคืนเฉพาะกลุ่มหวยที่ `isActive: true`
- เรียงลำดับตาม `sortOrder` และ `name`
- `code` จะถูกแปลงเป็น uppercase อัตโนมัติ
- `primaryColor` และ `backgroundColor` ต้องเป็น hex color format (#RRGGBB)

