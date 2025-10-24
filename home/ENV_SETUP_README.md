# 🔧 MG LOTTO Environment Configuration

## 📋 **การตั้งค่า Environment Variables**

### **1. ไฟล์ Configuration**

- **`env.config`** - ไฟล์หลักสำหรับการตั้งค่า environment variables
- **`src/env-config.ts`** - ไฟล์ fallback configuration สำหรับ Docker

### **2. การตั้งค่าที่สำคัญ**

#### **Database Configuration**
```env
DATABASE_URL=mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017
DATABASE_DBNAME=mglotto
```

#### **Server Configuration**
```env
PORT=3000
NODE_ENV=production
```

#### **Redis Configuration**
```env
REDIS_URL=redis://:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@redis:6379/0
```

#### **Session Configuration**
```env
SESSION_SECRET_KEY=YAYUwU1234
```

#### **ThaiBulkSMS Configuration**
```env
THAIBULKSMS_API_KEY=WMOI0Red-I2BVGjoc6-0Yg6E_AUfHH
THAIBULKSMS_API_SECRET=wbv_V57gCnjYBCoNpT5sexKYyYsJIQ
THAIBULKSMS_SENDER=San_dev
```

#### **Lobby Configuration**
```env
LOBBY_JWT_SECRET=LoTtOSecret@tpBIYywOPClWxRt5aBqDzg
LOBBY_URL=https://lotto.mglotto.com
```

#### **Version Configuration**
```env
APP_VERSION=1.0.0
BUILD_VERSION=2025.08.05
API_VERSION=v3
```

#### **Security Configuration**
```env
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax
COOKIE_HTTP_ONLY=true
COOKIE_MAX_AGE=15552000000
```

#### **Debug Configuration**
```env
DEBUG_MODE=false
LOG_LEVEL=info
```

### **3. การใช้งานใน Code**

#### **ใน TypeScript/JavaScript:**
```typescript
// ใช้ version ใน templates
const appVersion = process.env.APP_VERSION || '1.0.0';
const buildVersion = process.env.BUILD_VERSION || '2025.08.05';
const apiVersion = process.env.API_VERSION || 'v3';

// ใช้ใน session configuration
const sessionConfig = {
  secret: process.env.SESSION_SECRET_KEY,
  cookie: {
    secure: process.env.COOKIE_SECURE === 'true',
    httpOnly: process.env.COOKIE_HTTP_ONLY === 'true',
    maxAge: parseInt(process.env.COOKIE_MAX_AGE || '15552000000'),
    sameSite: process.env.COOKIE_SAME_SITE as 'lax' | 'strict' | 'none',
  }
};
```

#### **ใน EJS Templates:**
```ejs
<script src="/build/web/ez-lotto/app.<%= process.env.APP_VERSION %>.js?v=<%= process.env.BUILD_VERSION %>"></script>
```

### **4. การตั้งค่าใน Docker**

#### **docker-compose.full.yml:**
```yaml
home:
  build:
    context: ./home
    dockerfile: Dockerfile
  env_file:
    - ./home/env.config
  environment:
    # Version Configuration
    - APP_VERSION=1.0.0
    - BUILD_VERSION=2025.08.05
    - API_VERSION=v3
    # Security Configuration
    - COOKIE_SECURE=false
    - COOKIE_SAME_SITE=lax
    - COOKIE_HTTP_ONLY=true
    - COOKIE_MAX_AGE=15552000000
    # Debug Configuration
    - DEBUG_MODE=false
    - LOG_LEVEL=info
```

### **5. การ Debug Environment**

#### **ตรวจสอบ Environment Variables:**
```typescript
console.log('🐳 Environment configured for MG LOTTO (Docker)');
console.log('Database:', process.env.DATABASE_DBNAME);
console.log('Port:', process.env.PORT);
console.log('Environment:', process.env.NODE_ENV);
console.log('Version:', process.env.APP_VERSION);
console.log('Build:', process.env.BUILD_VERSION);
console.log('API Version:', process.env.API_VERSION);
console.log('Debug Mode:', process.env.DEBUG_MODE);
console.log('Log Level:', process.env.LOG_LEVEL);
```

### **6. การอัปเดต Version**

#### **อัปเดต Version ใน env.config:**
```env
# Version Configuration
APP_VERSION=1.1.0
BUILD_VERSION=2025.08.06
API_VERSION=v3
```

#### **Restart Container:**
```bash
docker restart mglotto-home
```

### **7. ข้อควรระวัง**

- ✅ **ห้าม commit ไฟล์ `.env`** ลง git
- ✅ **ใช้ `env.config`** สำหรับ Docker environment
- ✅ **ตรวจสอบ environment variables** ก่อน deploy
- ✅ **ใช้ fallback values** ใน `env-config.ts`

### **8. การแก้ไขปัญหา**

#### **ปัญหา: Environment variables ไม่โหลด**
```bash
# ตรวจสอบไฟล์ env.config
cat home/env.config

# ตรวจสอบ Docker logs
docker logs mglotto-home

# Restart container
docker restart mglotto-home
```

#### **ปัญหา: Session ไม่ทำงาน**
```env
# ตรวจสอบ cookie settings
COOKIE_SECURE=false
COOKIE_SAME_SITE=lax
COOKIE_HTTP_ONLY=true
```

---

**🎯 การตั้งค่า Environment Variables เสร็จสมบูรณ์แล้ว!** 