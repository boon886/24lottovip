# Migration Script: limit_lottos Collection

## สรุปการเปลี่ยนแปลง

### โครงสร้างเก่า (Old Structure)
```
limit_lottos collection:
- Document 1: { userId: ObjectId("..."), lottoId: ObjectId("..."), rates: {...} }
- Document 2: { userId: ObjectId("..."), lottoId: ObjectId("..."), rates: {...} }
- ... (หลาย documents ต่อ 1 user)
```

### โครงสร้างใหม่ (New Structure)
```
limit_lottos collection:
- Document 1: { 
    userId: ObjectId("..."), 
    lottos: {
      "lottoId1": { rates: {...} },
      "lottoId2": { rates: {...} },
      ...
    }
  }
  (1 document ต่อ 1 user)
```

## วิธีการใช้งาน

### 1. ตรวจสอบข้อมูลเก่า
```bash
# เชื่อมต่อ MongoDB และตรวจสอบ
db.limit_lottos.find({ lottoId: { $exists: true } }).count()
```

### 2. รัน Migration Script

**Option A: ใช้ tsx (Development)**
```bash
cd agent/backend
npx tsx src/scripts/migrate-limit-lottos.ts
```

**Option B: Build แล้วรัน (Production)**
```bash
cd agent/backend
npm run build
node dist/scripts/migrate-limit-lottos.js
```

### 3. ตรวจสอบผลลัพธ์
- Script จะแสดงสรุปจำนวน users ที่ migrate สำเร็จ
- ข้อมูลเก่าจะยังคงอยู่ (ไม่ได้ลบทิ้ง) เพื่อความปลอดภัย

### 4. ลบข้อมูลเก่า (Optional)
หลังจากตรวจสอบว่าข้อมูลใหม่ทำงานถูกต้องแล้ว:

1. เปิดไฟล์ `migrate-limit-lottos.ts`
2. Uncomment บรรทัดที่ลบข้อมูลเก่า:
```typescript
// 5. ลบข้อมูลเก่า
console.log('🗑️  Deleting old format documents...')
const deleteResult = await collection.deleteMany({ lottoId: { $exists: true } })
console.log(`✅ Deleted ${deleteResult.deletedCount} old documents`)
```

3. รัน script อีกครั้งเพื่อลบข้อมูลเก่า

## ข้อควรระวัง

1. **Backup ข้อมูลก่อน migrate**: 
   ```bash
   mongodump --db=mglotto --collection=limit_lottos --out=./backup
   ```

2. **ทดสอบใน Development ก่อน**: รัน migration ใน development environment ก่อน production

3. **ตรวจสอบข้อมูลหลัง migrate**: ตรวจสอบว่าข้อมูลถูกต้องก่อนลบข้อมูลเก่า

4. **Unique Constraint**: Schema ใหม่มี `unique: true` ที่ `userId` ดังนั้นถ้ามีข้อมูลเก่าซ้ำจะเกิด error

## Troubleshooting

### Error: E11000 duplicate key error
- **สาเหตุ**: มีข้อมูลเก่าซ้ำ (หลาย documents สำหรับ user เดียวกัน)
- **แก้ไข**: Migration script จะ merge ข้อมูลอัตโนมัติ

### Error: Cannot find module
- **สาเหตุ**: ไม่ได้ install dependencies
- **แก้ไข**: `npm install`

### ข้อมูลไม่ถูก migrate
- ตรวจสอบว่า MongoDB connection string ถูกต้อง
- ตรวจสอบว่า collection name ถูกต้อง (`limit_lottos`)

