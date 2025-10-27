# 🚀 LINE LIFF Setup Guide

คู่มือการตั้งค่า LINE LIFF เพื่อเปิดหน้าเว็บ Frontend ใน LINE App

## 📋 สิ่งที่ต้องทำ

### 1. สร้าง LIFF App ใน LINE Developers Console

1. เข้าไปที่ [LINE Developers Console](https://developers.line.biz/console/)
2. เลือก Channel ที่ต้องการ
3. ไปที่แท็บ **LIFF**
4. กด **Add** เพื่อสร้าง LIFF App ใหม่

### 2. ตั้งค่า LIFF App

#### Basic Settings:
- **Name**: `Lottery Betting Frontend` (หรือชื่ออื่นตามต้องการ)
- **Description**: `หน้าสำหรับแทงหวยผ่าน LINE`

#### Endpoint URL:
```
https://lotto.ultra7.uk
```

#### Scope:
- ✅ `profile` - ดึงข้อมูล profile ของ user
- ✅ `openid` - ใช้ LINE Login (ถ้าต้องการ)
- ✅ `email` - ดึง email ของ user (ถ้าต้องการ)

#### Bot Link Feature:
- ✅ Enable Bot link feature
- **Option**: `Open in external browser`

### 3. Save LIFF ID

หลังจากสร้าง LIFF App จะได้ **LIFF ID** ดูเหมือน:
```
1654185688-AbCdEfGh
```

### 4. ตั้งค่า Environment Variables

เพิ่ม LIFF ID ในไฟล์ `.env` หรือ environment ของ Dokploy:

```bash
# LIFF Configuration
LIFF_ID=1654185688-AbCdEfGh
LIFF_FRONTEND_ID=1654185688-AbCdEfGh

# Frontend URL
FRONTEND_URL=https://lotto.ultra7.uk
```

### 5. Configuration ใน Frontend

อัปเดต `next.config.mjs` ของ Frontend เพื่อรองรับ LIFF:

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
  
  // ... rest of config ...
};
```

### 6. ตั้งค่า Frontend เพื่อรองรับ LIFF

ใน Frontend (Next.js) ต้อง:

#### แก้ไข `app/page.tsx`:

```typescript
'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import liff from '@line/liff';

export default function Page() {
  const searchParams = useSearchParams();
  const lineUserId = searchParams.get('lineUserId');
  const periodId = searchParams.get('periodId');
  const [liffObject, setLiffObject] = useState<any>(null);
  const [isInLIFF, setIsInLIFF] = useState(false);

  useEffect(() => {
    // ตรวจสอบว่าอยู่ใน LINE LIFF หรือไม่
    if (typeof window !== 'undefined' && window.liff) {
      setLiffObject(window.liff);
      setIsInLIFF(true);
      
      // Initialize LIFF
      liff.init({ liffId: process.env.NEXT_PUBLIC_LIFF_ID! })
        .then(() => {
          console.log('LIFF initialized');
        })
        .catch((err) => {
          console.error('LIFF initialization error', err);
        });
    }
  }, []);

  console.log('LINE User ID:', lineUserId);
  console.log('Period ID:', periodId);
  console.log('Is in LIFF:', isInLIFF);

  return (
    <div>
      <h1>Lottery Betting</h1>
      {/* Rest of your component */}
    </div>
  );
}
```

#### ติดตั้ง LIFF SDK:

```bash
cd Frontend
npm install @line/liff
```

## 🎯 URL Format

หลังตั้งค่า LIFF จะได้ URL แบบนี้:

```
https://liff.line.me/{LIFF_ID}?lineUserId={USER_ID}&periodId={PERIOD_ID}
```

## ✅ Testing

1. Deploy LINE OA Service ขึ้น Dokploy
2. Deploy Frontend ที่รองรับ LIFF
3. ทดสอบการคลิกปุ่มจาก LINE
4. ตรวจสอบว่าเปิดหน้าเว็บใน LINE App ได้

## 📚 References

- [LINE LIFF Documentation](https://developers.line.biz/en/docs/liff/)
- [LIFF SDK Documentation](https://developers.line.biz/en/docs/liff/developing-liff-apps/)
- [LINE Developers Console](https://developers.line.biz/console/)

## ⚠️ Important Notes

1. **LIFF ทำงานได้เฉพาะใน LINE App** - ถ้าเปิดจาก web browser อาจไม่ทำงาน
2. **Bot link feature** - ต้องเปิดใช้งานเพื่อให้ LIFF ทำงาน
3. **HTTPS required** - Frontend ต้องใช้ HTTPS
4. **Domain verification** - ต้อง verify domain ใน LINE Developers Console

## 🔧 Troubleshooting

### Problem: LIFF ไม่เปิดหน้าเว็บ
- ตรวจสอบ LIFF ID ว่าถูกต้อง
- ตรวจสอบ Frontend URL ว่าใช้ HTTPS
- ตรวจสอบว่าเปิด Bot link feature

### Problem: ไม่สามารถดึงข้อมูล user ได้
- ตรวจสอบ Scope ที่ตั้งค่าใน LIFF App
- ตรวจสอบว่า Frontend รองรับ LIFF SDK

### Problem: CORS Error
- เพิ่ม `https://liff.line.me` ใน CORS allowed origins
- ตรวจสอบ Content-Security-Policy
