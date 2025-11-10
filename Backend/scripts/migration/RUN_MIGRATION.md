# วิธีรัน Migration Script

## ปัญหาที่พบ
```
Error: Cannot find module 'mongoose'
```

## วิธีแก้ไข

### 1. ติดตั้ง Dependencies
```bash
# ไปที่ Backend directory
cd C:\MyProject_2025\max_lotto_project\Backend

# ติดตั้ง dependencies
npm install
```

### 2. ตรวจสอบ .env file
ตรวจสอบว่ามี `.env` file ใน Backend directory และมี:
```
MONGODB_URI=mongodb://localhost:27017/your-db-name
# หรือ
MONGO_URI=mongodb://localhost:27017/your-db-name
```

### 3. รัน Migration Script
```bash
# จาก Backend directory
cd C:\MyProject_2025\max_lotto_project\Backend
node scripts/migration/migrate_to_new_structure.js
```

## หมายเหตุ
- ⚠️ **Backup database ก่อนรัน script**
- Script จะเปลี่ยน working directory ไปที่ Backend อัตโนมัติ
- ถ้ายังมี error ให้ตรวจสอบว่า mongoose ติดตั้งแล้วหรือไม่

