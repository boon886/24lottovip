# Scripts Directory

โฟลเดอร์นี้เก็บสคริปต์ต่างๆ สำหรับการจัดการและตรวจสอบระบบ

## โครงสร้างโฟลเดอร์

### 📁 network/
สคริปต์สำหรับตรวจสอบเครือข่ายผู้ใช้
- `check_network_simple.js` - ตรวจสอบเครือข่ายแบบง่าย
- `check_user_network.js` - ตรวจสอบเครือข่ายผู้ใช้แบบพื้นฐาน
- `check_user_network_advanced.js` - ตรวจสอบเครือข่ายผู้ใช้แบบขั้นสูง

### 📁 fixes/
สคริปต์สำหรับแก้ไขข้อมูล
- `fix_user_rates.js` - แก้ไข rates ของผู้ใช้
- `fix_orphaned_users.js` - แก้ไขผู้ใช้ที่ไม่มี parent
- `fix_upline_data.js` - แก้ไขข้อมูล upline
- `fix_bet_types_in_summary.js` - แก้ไข bet types ใน summary
- `fix_billsumaries_issue.js` - แก้ไขปัญหา billsumaries

### 📁 tests/
สคริปต์สำหรับทดสอบระบบ
- `test_*.js` - สคริปต์ทดสอบต่างๆ

### 📁 data/
สคริปต์สำหรับจัดการข้อมูล
- `create_sample_data.js` - สร้างข้อมูลตัวอย่าง
- `create_sample_periods.js` - สร้าง periods ตัวอย่าง
- `reset_and_create_sample.js` - รีเซ็ตและสร้างข้อมูลตัวอย่าง

### 📁 debug/
สคริปต์สำหรับ debug และ optimize
- `debug_*.js` - สคริปต์ debug
- `analyze_*.js` - สคริปต์วิเคราะห์
- `check_*.js` - สคริปต์ตรวจสอบ
- `optimize_*.js` - สคริปต์ optimize

### 📁 backup/
สคริปต์สำหรับ backup ฐานข้อมูล
- `backup_database.js` - สร้าง backup ฐานข้อมูล MongoDB
- `BACKUP_README.md` - คู่มือการใช้งาน backup script

## วิธีการใช้งาน

### ตรวจสอบเครือข่ายผู้ใช้
```bash
# ตรวจสอบแบบง่าย
node scripts/network/check_network_simple.js

# ตรวจสอบแบบพื้นฐาน
node scripts/network/check_user_network.js

# ตรวจสอบแบบขั้นสูง
node scripts/network/check_user_network_advanced.js
```

### แก้ไขข้อมูลผู้ใช้
```bash
# แก้ไข rates ของผู้ใช้ (คัดลอกจาก parent)
node scripts/fixes/fix_user_rates.js --preview  # ดู preview
node scripts/fixes/fix_user_rates.js --fix      # แก้ไขจริง

# แก้ไขผู้ใช้ที่ไม่มี parent (orphaned users)
node scripts/fixes/fix_orphaned_users.js --preview  # ดู preview
node scripts/fixes/fix_orphaned_users.js --fix      # แก้ไขจริง

# แก้ไข bet types ใน summary
node scripts/fixes/fix_bet_types_in_summary.js

# แก้ไข billsumaries issue
node scripts/fixes/fix_billsumaries_issue.js

# แก้ไข upline data
node scripts/fixes/fix_upline_data.js
```

### สร้างข้อมูลตัวอย่าง
```bash
# สร้างข้อมูลตัวอย่าง
node scripts/data/create_sample_data.js

# รีเซ็ตและสร้างข้อมูลใหม่
node scripts/data/reset_and_create_sample.js
```

### ทดสอบระบบ
```bash
# ทดสอบ API
node scripts/tests/test-api.js

# ทดสอบ bet controller
node scripts/tests/test_bet_controller.js
```

### Backup ฐานข้อมูล
```bash
# สร้าง backup ใหม่
node scripts/backup_database.js

# แสดงรายการไฟล์ backup
node scripts/backup_database.js --list

# ลบไฟล์ backup เก่า
node scripts/backup_database.js --cleanup --keep=7
```

## หมายเหตุ
- ไฟล์หลักของแอปพลิเคชัน (`app.js`, `schema.js`, `model.js`) อยู่ในโฟลเดอร์หลักของ Backend
- สคริปต์ทั้งหมดใช้การเชื่อมต่อฐานข้อมูลจาก `config/database.js`
- ควรรันสคริปต์จากโฟลเดอร์ Backend เท่านั้น

## การแก้ไขล่าสุด (2025)
### ✅ แก้ไข Path Import
- แก้ไข path ของ import ในไฟล์ทั้งหมดในโฟลเดอร์ `fixes/`
- เปลี่ยนจาก `./models/` เป็น `../../models/`
- แก้ไข database connection ใน `fix_billsumaries_issue.js`
- ตอนนี้สคริปต์ทั้งหมดสามารถรันได้แล้ว

### 📋 ฟีเจอร์ของสคริปต์
- **fix_user_rates.js**: คัดลอก shareRates และ payRates จาก parent ของ user
- **fix_orphaned_users.js**: เพิ่ม shareRates และ payRates ให้กับ users ที่ไม่มี parent
- **fix_bet_types_in_summary.js**: แก้ไข typeofbet ใน lotto_billsumaries ให้เป็นภาษาไทย
- **fix_billsumaries_issue.js**: แก้ไขปัญหาการบันทึกข้อมูลใน lotto_billsumaries
- **fix_upline_data.js**: แก้ไขข้อมูล upline และเพิ่ม rates ให้ users
- **update_all_member_payrates.js**: อัปเดต payRates ของสมาชิกทั้งหมดจาก collection pay_rates
- สคริปต์บางตัวมีโหมด `--preview` และ `--fix`

### 🆕 Script ใหม่
- **backup_database.js**: สร้าง backup ฐานข้อมูล MongoDB และจัดการไฟล์ backup
  - สร้าง backup แบบ compressed (.gz)
  - จัดการไฟล์ backup เก่า
  - แสดงรายการไฟล์ backup
  - รองรับ PowerShell 