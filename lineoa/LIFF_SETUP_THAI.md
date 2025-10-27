# 🚀 คู่มือการตั้งค่า LINE LIFF สำหรับระบบแทงหวย

## 📋 ขั้นตอนการตั้งค่า

### 1️⃣ สร้าง LIFF App ใน LINE Developers Console

1. เข้าไปที่ [LINE Developers Console](https://developers.line.biz/console/)
2. เลือก Channel ที่ต้องการ
3. ไปที่แท็บ **LIFF**
4. กด **Add** เพื่อสร้าง LIFF App ใหม่

### 2️⃣ ตั้งค่า LIFF App

#### Basic Settings:
- **Name**: `Lottery Betting Frontend`
- **Description**: `หน้าสำหรับแทงหวยผ่าน LINE`

#### Endpoint URL:
```
https://lotto.ultra7.uk
```

#### Scope:
- ✅ `profile` - ดึงข้อมูล profile ของ user
- ✅ `openid` - ใช้ LINE Login
- ✅ `email` - ดึง email ของ user (ถ้าต้องการ)

#### Bot link feature:
- ✅ Enable Bot link feature
- **Option**: `Open in external browser`

### 3️⃣ บันทึก LIFF ID

หลังจากสร้าง LIFF App จะได้ **LIFF ID** ดูเหมือน:
```
1654185688-AbCdEfGh
```

### 4️⃣ ตั้งค่า Environment Variables

เพิ่ม LIFF ID ในไฟล์ `.env` หรือ environment ของ Dokploy:

```bash
# LIFF Configuration
LIFF_ID=1654185688-AbCdEfGh
LIFF_FRONTEND_ID=1654185688-AbCdEfGh

# Frontend URL
FRONTEND_URL=https://lotto.ultra7.uk
```

### 5️⃣ Configuration ใน Frontend (Next.js)

#### ติดตั้ง LIFF SDK:
```bash
cd ../frontend  # หรือ path ที่มี Frontend
npm install @line/liff
npm install --save-dev @types/line__liff
```

#### แก้ไข `next.config.mjs`:
```javascript
const nextConfig = {
  // ... existing config ...
  
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'ALLOW-FROM https://liff.line.me'
          },
          {
            key: 'Content-Security-Policy',
            value: "frame-ancestors 'self' https://liff.line.me"
          }
        ],
      },
    ]
  },
};
```

### 6️⃣ ตั้งค่า Frontend เพื่อรองรับ LIFF

#### สร้างไฟล์ `.env.local`:
```bash
NEXT_PUBLIC_LIFF_ID=1654185688-AbCdEfGh
```

#### แก้ไข Frontend Page:

**ตัวอย่าง: `app/page.tsx`**
```typescript
'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import liff from '@line/liff';

export default function Page() {
  const searchParams = useSearchParams();
  const lineUserId = searchParams.get('lud');
  const periodId = searchParams.get('pid');
  
  const [liffObject, setLiffObject] = useState<any>(null);
  const [isInLIFF, setIsInLIFF] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    // Initialize LIFF
    const initLIFF = async () => {
      try {
        const liffId = process.env.NEXT_PUBLIC_LIFF_ID;
        if (!liffId) {
          console.error('LIFF ID not found');
          return;
        }

        await liff.init({ liffId });
        setLiffObject(liff);
        setIsInLIFF(liff.isInClient());
        
        console.log('LIFF initialized successfully');
        
        // ดึงข้อมูล profile (ถ้ารองรับ)
        if (liff.isLoggedIn()) {
          const profileData = await liff.getProfile();
          setProfile(profileData);
          console.log('Profile:', profileData);
        }
      } catch (err) {
        console.error('LIFF initialization error', err);
      }
    };

    initLIFF();
  }, []);

  console.log('LINE User ID:', lineUserId);
  console.log('Period ID:', periodId);
  console.log('Is in LIFF:', isInLIFF);

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">แทงหวย</h1>
      
      {profile && (
        <div className="mb-4">
          <p>ชื่อ: {profile.displayName}</p>
          <p>User ID: {profile.userId}</p>
        </div>
      )}
      
      <div className="mb-4">
        <p>Period ID: {periodId}</p>
        <p>Status: {isInLIFF ? 'อยู่ใน LINE App' : 'เปิดจาก Web'}</p>
      </div>
      
      {/* Rest of your component */}
    </div>
  );
}
```

## 🎯 URL Format

หลังตั้งค่า LIFF จะได้ URL แบบนี้:

```
https://liff.line.me/{LIFF_ID}?lud={USER_ID}&pid={PERIOD_ID}
```

**ตัวอย่าง:**
```
https://liff.line.me/1654185688-AbCdEfGh?lud=U1234567890abcdef&pid=679c47a1092ce867fdf2be0d
```

## ✅ การทดสอบ

1. **Deploy LINE OA Service** ขึ้น Dokploy
2. **Deploy Frontend** ที่รองรับ LIFF
3. ทดสอบการคลิกปุ่มจาก LINE
4. ตรวจสอบว่าเปิดหน้าเว็บใน LINE App ได้

## 📊 Flow การทำงาน

```
User กดปุ่ม "เปิดรับ" 
  ↓
Server สร้าง LIFF URL 
  ↓
LINE Bot ส่ง Flex Message พร้อม URI Action
  ↓
User กดปุ่ม "เปิดหน้าเว็บทันที"
  ↓
เปิด Frontend ใน LINE App (LIFF)
  ↓
Frontend รับ Parameters (lud, pid)
  ↓
แสดงฟอร์มแทงหวย
```

## 🔧 Troubleshooting

### ❌ LIFF ไม่เปิดหน้าเว็บ
- ✅ ตรวจสอบ LIFF ID ว่าถูกต้อง
- ✅ ตรวจสอบ Frontend URL ว่าใช้ HTTPS
- ✅ ตรวจสอบว่าเปิด Bot link feature

### ❌ ไม่สามารถดึงข้อมูล user ได้
- ✅ ตรวจสอบ Scope ที่ตั้งค่าใน LIFF App
- ✅ ตรวจสอบว่า Frontend รองรับ LIFF SDK

### ❌ CORS Error
- ✅ เพิ่ม `https://liff.line.me` ใน CORS allowed origins
- ✅ ตรวจสอบ Content-Security-Policy

### ❌ Frontend แสดงผลไม่ถูกต้อง
- ✅ ตรวจสอบ X-Frame-Options
- ✅ ตรวจสอบ CSP headers
- ✅ ตรวจสอบว่า Frontend รองรับ iframe

## ⚠️ หมายเหตุสำคัญ

1. **LIFF ทำงานได้เฉพาะใน LINE App** - ถ้าเปิดจาก web browser อาจไม่ทำงาน
2. **Bot link feature** - ต้องเปิดใช้งานเพื่อให้ LIFF ทำงาน
3. **HTTPS required** - Frontend ต้องใช้ HTTPS
4. **Domain verification** - ต้อง verify domain ใน LINE Developers Console

## 📚 References

- [LINE LIFF Documentation](https://developers.line.biz/en/docs/liff/)
- [LIFF SDK Documentation](https://developers.line.biz/en/docs/liff/developing-liff-apps/)
- [LINE Developers Console](https://developers.line.biz/console/)

## 🎯 สิ่งที่ต้องทำตอนนี้

1. ✅ โค้ดใน `server.js` พร้อมใช้งานแล้ว
2. ⏳ **รอ**: สร้าง LIFF App ใน LINE Developers Console
3. ⏳ **รอ**: เพิ่ม LIFF_ID ใน Environment Variables
4. ⏳ **รอ**: ตั้งค่า Frontend ให้รองรับ LIFF

เมื่อทำครบแล้ว ระบบจะทำงานได้สมบูรณ์!

