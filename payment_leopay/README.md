# payment_leopay

โปรเจ็กต์ตัวอย่าง Node.js + Express สำหรับเริ่มต้นอย่างรวดเร็ว และเชื่อมต่อ LeoPay API

## การติดตั้ง

```bash
npm install
```

## การตั้งค่า Environment

สร้างไฟล์ `.env` ที่รากโปรเจ็กต์ (หากไม่มี) และกำหนดตัวแปรพื้นฐาน เช่น

```bash
PORT=3000
LEOPAY_BASE_URL=https://api.leopay.info
LEOPAY_CLIENT_ID=ใส่ค่า x-client-id ของคุณ
LEOPAY_SIGNATURE=ใส่ค่า x-signature ของคุณ
```

> หมายเหตุ: ไฟล์ `.env.example` ถูกบล็อกไม่ให้สร้างอัตโนมัติในสภาพแวดล้อมนี้ กรุณาสร้างไฟล์ `.env` ด้วยตนเองตามตัวอย่างด้านบน

## การรัน

- โหมดพัฒนา (auto-reload)

```bash
npm run dev
```

- โหมดปกติ

```bash
npm start
```

แอปจะรันบน `http://localhost:3000` (หรือพอร์ตที่ตั้งค่าใน `PORT`)

## เส้นทางทดสอบ

- `GET /health` ตรวจสอบสถานะบริการ

## การเรียกใช้งาน LeoPay ผ่านเซิร์ฟเวอร์นี้

- สร้างลูกค้า: `POST /leopay/customer`

ตัวอย่างคำสั่ง (ส่งไปยังเซิร์ฟเวอร์ของคุณ):

```bash
curl -X POST \
  'http://localhost:3000/leopay/customer' \
  -H 'Content-Type: application/json' \
  -d '{
    "bank_uuid": "00000000-0000-0000-0000-000000000000",
    "bank_account_number": "0000000000",
    "bank_account_name": "สมชาย สบายดี",
    "bank_account_name_en": "Somchai Sabuydee",
    "status": "active",
    "ref_code": "refCode"
  }'
```

## โครงสร้างไฟล์โดยย่อ

```
src/
  index.js         # จุดเริ่มต้นเซิร์ฟเวอร์
.  services/
.    leopayClient.js  # ตัวเชื่อมต่อ LeoPay API
.gitignore
package.json
```


