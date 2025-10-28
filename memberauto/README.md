# MemberAuto - ระบบแทงหวยอัตโนมัติ

โปรเจกต์แยกสำหรับหน้า lottery-betting จากระบบหลัก

## ไฟล์ที่ถูก Copy มาจาก Frontend

### ✅ Components
- `/components/ui/*` - UI Components ทั้งหมด (shadcn/ui)
- `/components/lottery/number-set-selector.tsx` - Component สำหรับเลือกเลขหวย

### ✅ Contexts
- `/contexts/AuthContext.tsx` - Authentication context

### ✅ Hooks
- `/hooks/use-mobile.tsx` - Hook สำหรับตรวจสอบ mobile
- `/hooks/useSessionKeepAlive.ts` - Hook สำหรับจัดการ session
- `/hooks/use-toast.ts` - Toast notification hook
- `/hooks/*` - Hooks อื่นๆ ทั้งหมด

### ✅ Services
- `/services/bet.ts` - API service สำหรับการแทง
- `/services/lottery.ts` - API service สำหรับหวย
- `/services/user.ts` - API service สำหรับ user

### ✅ Utils
- `/utils/jwt.ts` - JWT utilities
- `/utils/apiConfig.ts` - API configuration
- `/utils/sessionKeepAlive.ts` - Session management
- `/utils/sessionRecovery.ts` - Session recovery
- `/utils/tokenManager.ts` - Token management

### ✅ Types & Data
- `/types/lottery.ts` - Type definitions
- `/data/lotteries.ts` - ข้อมูลหวยทั้งหมด

### ✅ Pages
- `/app/lottery-betting/page.tsx` - หน้าแทงหวยหลัก
- `/app/lottery-betting/loading.tsx` - Loading component

### ✅ Public Assets
- `/public/images/*` - รูปภาพทั้งหมด

### ✅ Configuration
- `tailwind.config.ts` - Tailwind configuration
- `tsconfig.json` - TypeScript configuration
- `postcss.config.mjs` - PostCSS configuration
- `components.json` - shadcn/ui configuration
- `nodemon.json` - Nodemon configuration

## การติดตั้งและรัน

```bash
cd memberAuto
npm install
npm run dev
```

## Environment Variables

สร้างไฟล์ `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4001/api
PORT=4000
```

## โครงสร้างโปรเจกต์

```
memberAuto/
├── app/
│   ├── lottery-betting/     # หน้าแทงหวย
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── lottery/
│   │   └── number-set-selector.tsx
│   └── ui/                   # shadcn/ui components
├── contexts/
│   └── AuthContext.tsx
├── hooks/
│   ├── use-mobile.tsx
│   └── useSessionKeepAlive.ts
├── services/
│   ├── bet.ts
│   ├── lottery.ts
│   └── user.ts
├── utils/
│   ├── jwt.ts
│   ├── apiConfig.ts
│   └── sessionKeepAlive.ts
├── types/
│   └── lottery.ts
├── data/
│   └── lotteries.ts
└── public/
    └── images/
```

## ขั้นตอนต่อไป

1. ✅ Copy ไฟล์ทั้งหมดจาก Frontend
2. ✅ Setup configuration files
3. ⏳ Install dependencies (`npm install`)
4. ⏳ Setup environment variables
5. ⏳ Test ระบบ

## API Endpoints ที่ใช้

- `POST /api/bets` - สร้างการแทง
- `GET /api/bets/balance?userId=xxx` - ดึงยอดเงิน
- `GET /api/bets/user/:userId` - ดึงรายการแทงของผู้ใช้
- `GET /api/bets/:betId` - ดึงข้อมูลการแทง
- `GET /api/lottery/:id` - ดึงข้อมูลหวย
- `GET /api/lottery/periods` - ดึงข้อมูลรอบหวย

## Authentication

ระบบใช้ JWT token จาก URL parameter:

```
http://localhost:4000/lottery-betting?token=<JWT_TOKEN>
```

Token จะถูกเก็บใน localStorage สำหรับ session ต่อไป

## Session Management

- Session Keep Alive: รีเฟรชทุก 2 นาทีในหน้า betting
- Session Recovery: พยายามกู้คืน session อัตโนมัติ
- Session Health Check: ตรวจสอบสุขภาพของ session
