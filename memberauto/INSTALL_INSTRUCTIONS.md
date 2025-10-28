# 📦 คำแนะนำการติดตั้ง MemberAuto

## ✅ Dependencies ติดตั้งเสร็จแล้ว!

โปรเจกต์ถูก setup เรียบร้อยแล้วด้วยการรัน:
```bash
npm install --legacy-peer-deps
```

## 🚀 วิธีรันโปรเจกต์

### 1. สร้างไฟล์ `.env.local`

สร้างไฟล์ `.env.local` ที่ root ของ project:

```env
NEXT_PUBLIC_API_URL=http://localhost:4001/api
PORT=4000
```

### 2. รันโปรเจกต์

```bash
npm run dev
```

หรือใช้ nodemon สำหรับ auto-reload:
```bash
npm run dev:nodemon
```

### 3. เปิดเบราว์เซอร์

```
http://localhost:4000/lottery-betting?token=<JWT_TOKEN>
```

## ⚠️ หมายเหตุ

- ต้องมี Backend API running ที่ `http://localhost:4001`
- ต้องส่ง JWT Token ผ่าน URL parameter
- ใช้ `--legacy-peer-deps` เพราะมี conflict ระหว่าง React 19 กับบาง packages

## 📦 Dependencies ที่ติดตั้งแล้ว

✅ React 19, Next.js 14.2.18
✅ Tailwind CSS, PostCSS, Autoprefixer
✅ Radix UI Components (59 components)
✅ shadcn/ui Components
✅ Axios, JWT, Date-fns
✅ Lucide React Icons
✅ Canvas Confetti, React Confetti
✅ และอื่นๆ...

## 🔧 ถ้ามีปัญหา

ถ้ามีปัญหาติดตั้ง dependencies:
```bash
npm install --legacy-peer-deps
```

หรือถ้าต้องการ reinstall ทั้งหมด:
```bash
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

## 🎯 Test

1. รัน: `npm run dev`
2. เปิด: `http://localhost:4000/lottery-betting?token=YOUR_TOKEN`
3. ตรวจสอบว่าหน้า loading และแทงหวยทำงานได้

## 📝 หมายเหตุ

- **vaul** ถูกลบออกจาก dependencies เพราะยังไม่รองรับ React 19
- โปรเจกต์ใช้ `--legacy-peer-deps` เพื่อ bypass peer dependency warnings
- ต้องมี Backend API ที่ `http://localhost:4001` running

