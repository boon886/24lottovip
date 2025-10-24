# MG Lotto Admin - Cronjob Service

## ภาพรวม
Cronjob service สำหรับสร้างหวยประจำวันอัตโนมัติทุกวันเวลา 4:00 น. (เวลาไทย)

## คุณสมบัติ
- 🕐 **สร้างหวยอัตโนมัติ**: สร้างหวยประจำวันทุกวันเวลา 4:00 น.
- 🧹 **ทำความสะอาดข้อมูล**: ลบข้อมูลหวยเก่าที่เกิน 7 วันทุกวันเวลา 3:00 น.
- 🎯 **หวยหลากหลาย**: รองรับหวยไทย, ลาว, เวียดนาม, และยี่กี
- ⏰ **Timezone Support**: ใช้เวลาไทย (Asia/Bangkok)
- 🐳 **Docker Ready**: รองรับการรันใน Docker container

## ประเภทหวยที่สร้างอัตโนมัติ

### หวยรายวัน
1. **หวยรัฐบาลไทย - รอบเช้า** (06:00 - 09:00)
2. **หวยรัฐบาลไทย - รอบบ่าย** (12:00 - 15:00)  
3. **หวยลาว - รอบเช้า** (08:00 - 11:00)
4. **หวยลาว - รอบบ่าย** (14:00 - 17:00)
5. **หวยเวียดนาม** (10:00 - 18:00)

### หวยยี่กี
- **288 รอบต่อวัน** (ทุก 5 นาที)
- **เวลา**: 00:00 - 23:59
- **รอบแรก**: 00:00 - 00:04:50
- **รอบสุดท้าย**: 23:55 - 23:59:50

## การติดตั้ง

### 1. Installation Dependencies
```bash
cd admin/cronjob
npm install
```

### 2. Environment Variables
สร้างไฟล์ `.env` จาก `.env.example`:
```bash
cp .env.example .env
```

แก้ไขค่าตัวแปรใน `.env`:
```env
MONGO_URL=mongodb://82.112.238.186:57017/mglotto
TZ=Asia/Bangkok
NODE_ENV=production
LOG_LEVEL=info
```

### 3. การรัน

#### รันแบบ Standalone
```bash
# Production mode
npm start

# Development mode (with nodemon)
npm run dev

# ทดสอบการทำงาน
npm test
```

#### รันด้วย Docker
```bash
# Build และรัน
docker-compose up --build

# รันใน background
docker-compose up -d

# ดู logs
docker-compose logs -f mglotto-cronjob

# หยุดการทำงาน
docker-compose down
```

### 4. Integration กับ Admin Service

เพิ่มในไฟล์ `.env` ของ admin service:
```env
ENABLE_CRONJOB=true
```

แล้วรัน admin service ตามปกติ cronjob จะเริ่มทำงานอัตโนมัติ

## การทำงาน

### Cron Schedules
```javascript
// สร้างหวยใหม่ทุกวันเวลา 4:00 น.
'0 4 * * *'  // 04:00 Asia/Bangkok

// ทำความสะอาดข้อมูลเก่าทุกวันเวลา 3:00 น.  
'0 3 * * *'  // 03:00 Asia/Bangkok
```

### Database Collections
- **lotto_periods**: เก็บข้อมูลรอบหวย
- **lottery_categories**: เก็บประเภทหวย (ถ้ามี)

### Log Format
```
🎯 เริ่มสร้างหวยประจำวันสำหรับวันที่ 2025-09-13
⚠️ มีหวยประจำวันสำหรับวันที่ 2025-09-13 อยู่แล้ว จำนวน 5 รายการ
✅ สร้างหวยประจำวันสำเร็จ จำนวน 293 รายการ สำหรับวันที่ 2025-09-13
🗑️ ลบข้อมูลหวยเก่าที่เกิน 7 วัน จำนวน 150 รายการ
```

## การทดสอบ

### ทดสอบการสร้างหวย
```bash
node test-scheduler.js
```

### ทดสอบ Cron Schedule
```bash
# ตรวจสอบว่า cron expression ถูกต้อง
node -e "
const cron = require('node-cron');
console.log('4:00 AM daily valid:', cron.validate('0 4 * * *'));
console.log('3:00 AM daily valid:', cron.validate('0 3 * * *'));
"
```

### Manual Test
```bash
# รันการสร้างหวยทันที
node -e "
const { createDailyLotteryPeriods } = require('./lottery-scheduler');
createDailyLotteryPeriods().then(() => process.exit(0));
"
```

## Monitoring

### Health Check
```bash
# ตรวจสอบสถานะ container
docker ps | grep mglotto-cronjob

# ตรวจสอบ health check
docker inspect mglotto-cronjob | grep Health -A 10
```

### Logs
```bash
# Docker logs
docker logs mglotto-cronjob -f

# ถ้ามี volume สำหรับ logs
tail -f ./logs/cronjob.log
```

## Troubleshooting

### Common Issues

1. **MongoDB Connection Failed**
```bash
# ตรวจสอบการเชื่อมต่อ
docker exec mglotto-cronjob ping 82.112.238.186

# ตรวจสอบ environment variables
docker exec mglotto-cronjob env | grep MONGO
```

2. **Timezone Issues**
```bash
# ตรวจสอบ timezone ใน container
docker exec mglotto-cronjob date
docker exec mglotto-cronjob cat /etc/timezone
```

3. **Cron Jobs Not Running**
```bash
# ตรวจสอบ cron process
docker exec mglotto-cronjob ps aux | grep cron

# ตรวจสอบ logs
docker logs mglotto-cronjob | grep "Cron"
```

4. **Duplicate Lottery Periods**
```bash
# ตรวจสอบในฐานข้อมูล
db.lotto_periods.countDocuments({day_rounds: "2025-09-13"})

# ลบข้อมูลซ้ำ (ระวัง!)
db.lotto_periods.deleteMany({day_rounds: "2025-09-13"})
```

### Debug Commands
```bash
# เข้าไปใน container
docker exec -it mglotto-cronjob sh

# ตรวจสอบ process
docker exec mglotto-cronjob ps aux

# ตรวจสอบ environment
docker exec mglotto-cronjob env

# ทดสอบการเชื่อมต่อ MongoDB
docker exec mglotto-cronjob node -e "
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URL)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB error:', err));
"
```

## การ Deploy

### Production Deployment
1. Build Docker image
2. Configure environment variables
3. Run with docker-compose
4. Monitor logs and health checks

### Integration with Main Stack
เพิ่มใน `docker-compose.full.yml`:
```yaml
services:
  admin-cronjob:
    build: ./admin/cronjob
    environment:
      - MONGO_URL=${MONGO_URL}
      - TZ=Asia/Bangkok
      - NODE_ENV=production
    networks:
      - mglotto-network
    restart: unless-stopped
```

## Security Notes
- ใช้ non-root user ใน container
- ไม่เปิด port ออกนอก
- ใช้ environment variables สำหรับ sensitive data
- Regular security updates สำหรับ dependencies

## License
ISC License - MG Lotto Team







