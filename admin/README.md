# Admin

แอป Node.js + Express สำหรับผู้ดูแลระบบ (admin) เชื่อมต่อ MongoDB แบบอ่านอย่างเดียว มีหน้าเว็บเข้าสู่ระบบ โดยอ่านข้อมูลผู้ใช้จากคอลเลกชัน `users` เท่านั้น

## การตั้งค่า

1) สร้างไฟล์ `.env` ในโฟลเดอร์โปรเจกต์และกำหนดค่า

```
PORT=3000
JWT_SECRET=ใส่ค่า-สุ่มที่คาดเดายาก
MONGO_URI=mongodb://readonly_user:readonly_password@localhost:27017/mglotto?authSource=admin
COOKIE_SECURE=false
```

2) สร้างผู้ใช้แบบ Read-only ใน MongoDB (ตัวอย่าง)

```js
// เชื่อมต่อ mongo shell แล้วรันบนฐานข้อมูลที่ต้องการอ่าน เช่น mglotto
use mglotto
db.createUser({
  user: "readonly_user",
  pwd: "readonly_password",
  roles: [ { role: "read", db: "mglotto" } ]
})
```

3) โครงสร้างเอกสารผู้ใช้ในคอลเลกชัน `users`

- ควรเก็บรหัสผ่านแบบแฮชในฟิลด์ `passwordHash` (แนะนำ)
- หากมีฟิลด์ `password` (plaintext) จะสามารถล็อกอินได้เช่นกัน แต่ไม่แนะนำในงานจริง

4) เครื่องมือแฮชรหัสผ่าน

```bash
npm run hash:pw -- yourpassword
```
จะได้ค่าแฮชเพื่อนำไปอัปเดตฟิลด์ `passwordHash` ของผู้ใช้

## การรัน

```bash
npm run dev
```

เปิด `http://localhost:3000/login`

## หมายเหตุด้านความปลอดภัย

- แอปนี้ไม่ทำการเขียนข้อมูลลงฐานข้อมูลใดๆ โดยโค้ดฝั่งเซิร์ฟเวอร์ใช้แต่คำสั่งอ่าน (`findOne`) เท่านั้น
- ควรบังคับสิทธิ์ read-only ที่ระดับ MongoDB user เสมอ


