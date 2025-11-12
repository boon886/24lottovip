# วิธีทดสอบ API `/api/items/by-type` ใน Postman

## ปัญหา
API นี้ต้องการ **session cookie** (`mglotto.id`) เพื่อ authentication

## วิธีแก้ไข

### วิธีที่ 1: Copy Cookie จาก Browser (แนะนำ)

1. **ล็อกอินผ่านหน้าเว็บ** (`https://agent.ultra7.uk` หรือ `http://localhost:3000`)

2. **เปิด Browser DevTools** (F12)
   - ไปที่แท็บ **Application** (Chrome) หรือ **Storage** (Firefox)
   - คลิก **Cookies** → เลือก domain ของเว็บ
   - หา cookie ชื่อ `mglotto.id`
   - **Copy ค่า** (Value) ของ cookie

3. **ใน Postman:**
   - ไปที่แท็บ **Headers**
   - เพิ่ม header:
     ```
     Cookie: mglotto.id=<ค่าที่ copy มา>
     ```
   - หรือไปที่แท็บ **Cookies** (ด้านล่าง)
     - คลิก **Add Cookie**
     - Name: `mglotto.id`
     - Value: `<ค่าที่ copy มา>`
     - Domain: `agent.ultra7.uk` (หรือ `localhost` ถ้าทดสอบ local)

4. **ส่ง Request:**
   - Method: `POST`
   - URL: `https://agent.ultra7.uk/api/items/by-type` (หรือ `http://localhost:4000/api/items/by-type`)
   - Body (raw JSON):
     ```json
     {
       "product": "679732143f9766b88b3aaa78",
       "period": "6913a3d0f0b729a092f5a4e3"
     }
     ```

### วิธีที่ 2: ใช้ Browser Extension

1. ติดตั้ง **Postman Interceptor** หรือ **Cookie Editor** extension
2. Extension จะดึง cookie จาก browser อัตโนมัติ

### วิธีที่ 3: ใช้ curl (Terminal)

```bash
# 1. ล็อกอินผ่าน browser และ copy cookie value
# 2. ใช้ curl พร้อม cookie:

curl -X POST https://agent.ultra7.uk/api/items/by-type \
  -H "Content-Type: application/json" \
  -H "Cookie: mglotto.id=<cookie-value>" \
  -d '{
    "product": "679732143f9766b88b3aaa78",
    "period": "6913a3d0f0b729a092f5a4e3"
  }'
```

## ตรวจสอบ Session

ทดสอบว่า session ยังใช้งานได้หรือไม่:

```bash
GET https://agent.ultra7.uk/api/session/health
Headers:
  Cookie: mglotto.id=<cookie-value>
```

ถ้าได้ response:
```json
{
  "success": true,
  "message": "Session is valid",
  "data": { ... }
}
```
แสดงว่า session ใช้งานได้

## หมายเหตุ

- Cookie จะหมดอายุใน **24 ชั่วโมง** (maxAge: 24 * 60 * 60 * 1000)
- ถ้า cookie หมดอายุ ต้องล็อกอินใหม่
- Cookie ชื่อ `mglotto.id` (จาก `session.ts`)

