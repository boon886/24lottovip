# Migration Scripts

## migrate_to_new_structure.js

Migration script สำหรับแยก LotteryBillSummary ออกเป็น 4 collections ใหม่

### วิธีใช้งาน

1. **Backup database ก่อน** (สำคัญมาก!)

2. **ตรวจสอบว่า mongoose และ dependencies ติดตั้งแล้ว:**
   ```bash
   cd Backend
   npm install
   ```

3. **รัน migration script:**
   ```bash
   # จาก Backend directory
   node scripts/migration/migrate_to_new_structure.js
   
   # หรือจาก root directory
   cd Backend
   node scripts/migration/migrate_to_new_structure.js
   ```

4. **ตรวจสอบผลลัพธ์:**
   - ดู console logs
   - ตรวจสอบข้อมูลใน database
   - เปรียบเทียบจำนวน documents

### ข้อควรระวัง

- ⚠️ **Backup database ก่อนรัน script**
- ⚠️ Script จะสร้างข้อมูลใหม่ใน collections ใหม่
- ⚠️ Collection เก่า (`lotto_billsumaries`) จะยังคงอยู่ (ไม่ถูกลบ)
- ⚠️ ถ้า bill ID ซ้ำ จะ skip (ไม่สร้างซ้ำ)

### Collections ที่จะถูกสร้าง

1. `lotto_bills` - ข้อมูลหลักของแต่ละรายการแทง
2. `lotto_billdetails` - รายละเอียดของแต่ละรายการแทง
3. `lotto_billkeeps` - ข้อมูลส่วนแบ่งของแต่ละสมาชิก
4. `lotto_billsumaries` - สรุปรายการ (ใหม่)

### Environment Variables

ต้องมี `.env` file ใน Backend directory พร้อม:
```
MONGODB_URI=mongodb://localhost:27017/your-db
```

