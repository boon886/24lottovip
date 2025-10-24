# Development Mode - OTP Bypass & Lobby Redirect

## 🔧 การตั้งค่า Development Mode

ในโหมด Development จะมีการปรับแต่งสำหรับความสะดวกในการพัฒนา:

### 1. **OTP SMS Bypass**
- **bypass การส่ง SMS** เพื่อความสะดวกในการพัฒนา

### 2. **Lobby URL Redirect**
- **redirect ไปยัง localhost:4002** แทน production URL

### ✅ วิธีการทำงาน:

1. **Production Mode** (`NODE_ENV=production`):
   - ส่ง SMS จริงผ่าน ThaiBulkSMS API
   - ต้องการ API credentials ที่ถูกต้อง
   - **Redirect ไปยัง `LOBBY_URL`** จาก environment variable

2. **Development Mode** (`NODE_ENV=development` หรือไม่ได้ตั้งค่า):
   - **ไม่ส่ง SMS จริง** - แสดง OTP ใน console log แทน
   - **Redirect ไปยัง `http://localhost:4002`** แทน production URL
   - Return success เสมอ

### 📋 ไฟล์ที่มีการ Bypass/Redirect:

| ไฟล์ | Endpoint | การทำงาน |
|------|----------|----------|
| `home/src/routes/api/register/requestOtp.ts` | `/_ajax_/v3/register/request-otp` | ✅ มี OTP bypass แล้ว |
| `home/src/routes/api/account/play.ts` | `/account/lobby/play` | ✅ มี Lobby URL redirect แล้ว |

### 🖥️ วิธีการดู OTP ใน Development:

เมื่อมีการขอ OTP ใน development mode จะเห็น log ใน console:

```
🔐 [DEV MODE] OTP for 0812345678: 1234
```

### 🎯 วิธีการดู Lobby Redirect:

เมื่อ redirect ไป lobby จะเห็น log ใน console:

```bash
# Development Mode
[DEVELOPMENT] Redirecting to lobby: http://localhost:4002

# Production Mode  
[PRODUCTION] Redirecting to lobby: https://lotto.ezlot.uk
```

### 🚀 วิธีการรัน:

```bash
# Development Mode (ไม่ส่ง SMS จริง + redirect localhost:4002)
NODE_ENV=development npm run dev

# Production Mode (ส่ง SMS จริง + redirect production URL)
NODE_ENV=production npm start
```

### 🐳 Docker Development:

เมื่อรัน development บน Docker:

```bash
# เริ่ม development server
docker compose up -d

# ตรวจสอบ logs
docker logs mglotto-api-main

# คุณจะเห็น:
# [DEVELOPMENT] Redirecting to lobby: http://localhost:4002
```

### ⚠️ หมายเหตุ:

1. **Security**: ห้ามใช้ bypass ใน production
2. **Testing**: ใน development ใช้ OTP ที่แสดงใน console
3. **Environment**: ตรวจสอบ `NODE_ENV` ให้ถูกต้อง
4. **Lobby URL**: ใน development จะ redirect ไป `localhost:4002` เสมอ

### 🔍 การ Debug:

ถ้าต้องการดู log การส่ง SMS ใน production ให้เพิ่ม logging ใน `thaibulksms.ts`:

```typescript
console.log('SMS API Response:', resp.status, resp.statusText);
```

### 🔧 การปรับแต่ง Development Lobby URL:

ถ้าต้องการเปลี่ยน development lobby URL ให้แก้ไขใน `home/src/routes/api/account/play.ts`:

```typescript
// Development: ใช้ URL ที่ต้องการ
lobbyUrl = "http://localhost:4002"  // เปลี่ยนได้ตามต้องการ
``` 