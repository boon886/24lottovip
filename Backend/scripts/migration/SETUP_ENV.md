# วิธีตั้งค่า Environment Variables สำหรับ Migration

## ปัญหา
```
MongooseServerSelectionError: connect ECONNREFUSED ::1:27017
```

## วิธีแก้ไข

### 1. สร้าง .env file ใน Backend directory

สร้างไฟล์ `.env` ใน `Backend` directory และเพิ่มข้อมูลต่อไปนี้:

#### วิธีที่ 1: ใช้ MONGO_URL (แนะนำ)
```env
MONGO_URL=mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:27017/mglotto?authSource=admin
```

#### วิธีที่ 2: ใช้ individual components
```env
MONGO_HOST=82.112.238.186
MONGO_PORT=27017
MONGO_USERNAME=root
MONGO_PASSWORD=PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd
MONGO_DATABASE=mglotto
MONGO_AUTH_DB=admin
```

### 2. ตรวจสอบ MongoDB Server

ตรวจสอบว่า MongoDB server รันอยู่:
- ถ้าเป็น remote server (82.112.238.186) ตรวจสอบว่า network/firewall อนุญาตให้เชื่อมต่อได้
- ถ้าเป็น local server ตรวจสอบว่า MongoDB service รันอยู่

### 3. รัน Migration Script อีกครั้ง

```bash
cd Backend
node scripts/migration/migrate_to_new_structure.js
```

## หมายเหตุ

- ⚠️ **อย่า commit .env file ลง git**
- ⚠️ **Backup database ก่อนรัน migration**
- 🔒 ข้อมูลใน .env file ควรเก็บเป็นความลับ

