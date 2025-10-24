# MG Lotto Admin - Cronjob Setup Summary

## 📋 สรุปการติดตั้ง Cronjob สำหรับสร้างหวยอัตโนมัติ

ได้สร้างระบบ cronjob สำหรับสร้างหวยประจำวันอัตโนมัติทุกวันเวลา 4:00 น. (เวลาไทย) เรียบร้อยแล้ว

## 🏗️ โครงสร้างไฟล์ที่สร้าง

```
admin/
├── cronjob/
│   ├── lottery-scheduler.js      # Main cronjob service
│   ├── test-scheduler.js         # Test script
│   ├── package.json             # Dependencies
│   ├── Dockerfile               # Docker configuration
│   ├── docker-compose.yml       # Docker compose for standalone
│   └── README.md                # Documentation
├── src/app.js                   # Updated to support cronjob
├── package.json                 # Updated with node-cron
└── docker-compose.dev.yml       # Updated with cronjob env vars
```

## ⚙️ คุณสมบัติที่ติดตั้ง

### 🕐 Cronjob Schedules
- **4:00 น. ทุกวัน**: สร้างหวยประจำวันใหม่
- **3:00 น. ทุกวัน**: ทำความสะอาดข้อมูลหวยเก่า (เกิน 7 วัน)

### 🎯 ประเภทหวยที่สร้างอัตโนมัติ
1. **หวยรัฐบาลไทย - รอบเช้า** (06:00-09:00)
2. **หวยรัฐบาลไทย - รอบบ่าย** (12:00-15:00)
3. **หวยลาว - รอบเช้า** (08:00-11:00)
4. **หวยลาว - รอบบ่าย** (14:00-17:00)
5. **หวยเวียดนาม** (10:00-18:00)
6. **หวยยี่กี 288 รอบ** (ทุก 5 นาที ตลอด 24 ชั่วโมง)

## 🚀 วิธีการใช้งาน

### 1. แบบ Integrated กับ Admin Service

```bash
# ตั้งค่า environment variable
ENABLE_CRONJOB=true

# รัน admin service ตามปกติ
cd admin
npm start
# หรือ
docker-compose -f docker-compose.dev.yml up
```

### 2. แบบ Standalone

```bash
# รัน cronjob service แยกต่างหาก
cd admin/cronjob
npm install
npm start

# หรือใช้ Docker
docker-compose up --build
```

### 3. แบบ Production (Full Stack)

ใน `docker-compose.full.yml` ได้เพิ่มการตั้งค่าแล้ว:
```yaml
environment:
  - ENABLE_CRONJOB=true
  - TZ=Asia/Bangkok
```

## 🧪 การทดสอบ

```bash
cd admin/cronjob

# ทดสอบการทำงาน
npm test

# ทดสอบการสร้างหวยทันที
node -e "
const { createDailyLotteryPeriods } = require('./lottery-scheduler');
createDailyLotteryPeriods().then(() => process.exit(0));
"
```

## 📊 ผลลัพธ์การทดสอบ

✅ **สำเร็จ**: 
- เชื่อมต่อ MongoDB ได้
- ตรวจสอบหวยที่มีอยู่แล้ว (พบ 61 รายการ)
- ระบบป้องกันการสร้างซ้ำทำงานได้
- การทำความสะอาดข้อมูลเก่าทำงานได้

## 🔧 การกำหนดค่า

### Environment Variables
```env
# ใน admin/.env หรือ docker-compose
ENABLE_CRONJOB=true
MONGO_URL=mongodb://root:password@82.112.238.186:57017/mglotto?authSource=admin
TZ=Asia/Bangkok
NODE_ENV=production
```

### Cron Expressions
```javascript
'0 4 * * *'  // 04:00 ทุกวัน (สร้างหวยใหม่)
'0 3 * * *'  // 03:00 ทุกวัน (ทำความสะอาด)
```

## 📝 การติดตาม

### Logs
```bash
# ดู logs
docker logs mglotto-admin -f

# ตรวจสอบในระบบ
kubectl logs deployment/mglotto-admin
```

### Health Check
```bash
# ตรวจสอบสถานะ
curl http://localhost:4006/health

# ตรวจสอบการทำงาน cronjob
docker exec mglotto-admin ps aux | grep node
```

## 🛡️ Features

### ✅ ป้องกันการสร้างซ้ำ
- ตรวจสอบหวยประจำวันที่มีอยู่แล้ว
- แสดงการแจ้งเตือนเมื่อพบข้อมูลซ้ำ

### ✅ การทำความสะอาดอัตโนมัติ
- ลบข้อมูลหวยเก่าที่เกิน 7 วัน
- เฉพาะหวยที่มีสถานะ 'completed' หรือ 'cancelled'

### ✅ Timezone Support
- ใช้เวลาไทย (Asia/Bangkok) สำหรับการกำหนดเวลา
- รองรับ Daylight Saving Time

### ✅ Docker Ready
- มี Dockerfile สำหรับ production
- มี docker-compose สำหรับ development
- Health check built-in

## 🚨 สิ่งที่ควรระวัง

1. **Database Connection**: ต้องใช้ URL ที่มี authentication
2. **Timezone**: ต้องตั้งค่า TZ=Asia/Bangkok
3. **Memory**: หวยยี่กี 288 รอบ อาจใช้ memory มาก
4. **Duplicate Prevention**: ระบบป้องกันการสร้างซ้ำทำงานอัตโนมัติ

## 🔄 การ Deploy

### Development
```bash
cd admin
docker-compose -f docker-compose.dev.yml up --build
```

### Production
```bash
# Full stack
docker-compose -f docker-compose.full.yml up admin --build

# หรือ standalone cronjob
cd admin/cronjob
docker-compose up -d
```

## 📞 Support

หากพบปัญหา:
1. ตรวจสอบ logs
2. ทดสอบการเชื่อมต่อ MongoDB
3. ยืนยัน environment variables
4. รัน test script เพื่อวินิจฉัย

---

**สถานะ**: ✅ พร้อมใช้งาน  
**เวอร์ชัน**: 1.0.0  
**อัพเดทล่าสุด**: 13 กันยายน 2025







