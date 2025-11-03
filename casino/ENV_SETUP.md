# วิธีการตั้งค่า Environment Variables

## 1. สร้างไฟล์ .env

ในโฟลเดอร์ `casino/` สร้างไฟล์ชื่อ `.env` (ไม่มี extension)

## 2. ใส่ค่าตามนี้:

```env
# AMBSuperAPI Configuration
# Production: https://api.hentory.io
# Staging: https://test.ambsuperapi.com
AMB_API_BASE_URL=https://test.ambsuperapi.com
AMB_AGENT_USERNAME=lottopjoe
AMB_API_KEY=your_api_key_here

# Server Configuration
PORT=3005
NODE_ENV=development

# Language and Currency (default)
DEFAULT_LANGUAGE=th
DEFAULT_CURRENCY=THB
```

## 3. แก้ไขค่าตามจริง

- `AMB_AGENT_USERNAME`: ใส่ Agent Username (เช่น `lottopjoe`)
- `AMB_API_KEY`: ใส่ API Key (x-api-key) ที่ได้จาก AMBSuperAPI Agent Profile
- `AMB_API_BASE_URL`: 
  - Production: `https://api.hentory.io`
  - Staging: `https://test.ambsuperapi.com`
- `PORT`: สามารถเปลี่ยน port ได้ถ้าต้องการ (default: 3005)
- `DEFAULT_LANGUAGE`: th (ไทย), en (อังกฤษ), etc.
- `DEFAULT_CURRENCY`: THB (บาท), USD (ดอลลาร์), etc.

**หมายเหตุ:** ระบบจะใช้ Basic Authentication โดยอัตโนมัติ โดยสร้างจาก `AMB_AGENT_USERNAME` และ `AMB_API_KEY` ตามรูปแบบ: `Base64(agent_username:x-api-key)`

## 4. ตรวจสอบ

เมื่อรัน `npm start` หรือ `npm run dev` ควรจะไม่มี error เกี่ยวกับ environment variables

## ⚠️ คำเตือน

- **อย่า commit ไฟล์ `.env` เข้า Git**
- ไฟล์ `.env` อยู่ใน `.gitignore` แล้ว
- แบ่งปัน API credentials ด้วยวิธีที่ปลอดภัยเท่านั้น

