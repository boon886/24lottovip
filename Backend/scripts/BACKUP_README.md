# 📋 Backup Database Script

Script สำหรับ backup ฐานข้อมูล MongoDB และจัดการไฟล์ backup

## 🚀 วิธีใช้งาน

### สร้าง Backup ใหม่
```powershell
node scripts/backup_database.js
```

### แสดงรายการไฟล์ Backup
```powershell
node scripts/backup_database.js --list
```

### ลบไฟล์ Backup เก่า
```powershell
node scripts/backup_database.js --cleanup
```

### ลบไฟล์เก่าและเก็บไว้ 30 วัน
```powershell
node scripts/backup_database.js --cleanup --keep=30
```

### แสดงข้อความช่วยเหลือ
```powershell
node scripts/backup_database.js --help
```

## 🔧 ตัวเลือก

| ตัวเลือก | คำอธิบาย |
|---------|----------|
| `--backup, -b` | สร้าง backup ใหม่ (ค่าเริ่มต้น) |
| `--list, -l` | แสดงรายการไฟล์ backup |
| `--cleanup, -c` | ลบไฟล์ backup เก่า |
| `--keep=N` | เก็บไฟล์ backup ไว้ N วัน (ค่าเริ่มต้น: 7) |
| `--help, -h` | แสดงข้อความช่วยเหลือ |

## 📁 โครงสร้างไฟล์

```
Backend/scripts/
├── backup_database.js    # Script หลัก
├── backup/              # Folder เก็บไฟล์ backup
│   ├── mglotto_backup_2025-01-XX-XX-XX-XX.gz
│   └── ...
└── BACKUP_README.md     # ไฟล์นี้
```

## 🔍 ข้อมูลการเชื่อมต่อ

- **Host**: 82.112.238.186
- **Port**: 27017
- **Database**: mglotto
- **Username**: root
- **Password**: PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd

## 📊 คุณสมบัติ

### ✅ ฟีเจอร์หลัก
- สร้าง backup ฐานข้อมูล MongoDB แบบ compressed (.gz)
- เก็บไฟล์ใน folder `scripts/backup/`
- ชื่อไฟล์มี timestamp (เช่น `mglotto_backup_2025-01-15-10-30-45.gz`)
- แสดงขนาดไฟล์และเวลาที่ใช้

### 🧹 การจัดการไฟล์
- ลบไฟล์ backup เก่าอัตโนมัติ
- กำหนดจำนวนวันที่เก็บไฟล์ได้
- แสดงรายการไฟล์ backup พร้อมขนาดและวันที่

### 🔒 ความปลอดภัย
- ใช้การเชื่อมต่อแบบ authenticated
- ไฟล์ backup ถูกบีบอัดเพื่อประหยัดพื้นที่
- ตรวจสอบการติดตั้ง MongoDB Tools

## ⚠️ ข้อกำหนด

### MongoDB Tools
ต้องติดตั้ง MongoDB Tools เพื่อใช้ `mongodump`:

**Windows:**
1. ดาวน์โหลดจาก: https://www.mongodb.com/try/download/database-tools
2. ติดตั้งและเพิ่ม PATH

**Linux/macOS:**
```bash
# Ubuntu/Debian
sudo apt-get install mongodb-database-tools

# macOS
brew install mongodb/brew/mongodb-database-tools
```

## 📝 ตัวอย่างการใช้งาน

### 1. สร้าง Backup ครั้งแรก
```powershell
node scripts/backup_database.js
```
**ผลลัพธ์:**
```
🚀 เริ่มต้นการทำงาน...
📁 สร้าง folder backup เรียบร้อย
🔍 กำลังตรวจสอบ mongodump...
🚀 เริ่มต้นการ backup ฐานข้อมูล...
📊 ฐานข้อมูล: mglotto
📍 เซิร์ฟเวอร์: 82.112.238.186:57017
💾 ไฟล์: mglotto_backup_2025-01-15-10-30-45.gz
✅ Backup สำเร็จ!
📁 ไฟล์: C:\...\backup\mglotto_backup_2025-01-15-10-30-45.gz
📏 ขนาด: 15.23 MB
⏱️  เวลาที่ใช้: 2500ms
```

### 2. ดูรายการไฟล์ Backup
```powershell
node scripts/backup_database.js --list
```
**ผลลัพธ์:**
```
📋 รายการไฟล์ backup:
  1. mglotto_backup_2025-01-15-10-30-45.gz (15.23 MB) - 15/1/2025 10:30:45
  2. mglotto_backup_2025-01-14-09-15-30.gz (14.87 MB) - 14/1/2025 09:15:30
```

### 3. ลบไฟล์เก่า
```powershell
node scripts/backup_database.js --cleanup --keep=7
```
**ผลลัพธ์:**
```
🧹 กำลังลบไฟล์ backup เก่า (เก่ากว่า 7 วัน)...
🗑️  ลบไฟล์เก่า: mglotto_backup_2025-01-08-10-30-45.gz
✅ ลบไฟล์เก่า 1 ไฟล์
```

## 🔄 การตั้งค่า Cron Job (Linux/macOS)

### สร้าง Backup ทุกวันเวลา 02:00
```bash
# เปิด crontab
crontab -e

# เพิ่มบรรทัดนี้
0 2 * * * cd /path/to/Backend && node scripts/backup_database.js
```

### สร้าง Backup และลบไฟล์เก่าทุกสัปดาห์
```bash
# ทุกวันอาทิตย์เวลา 03:00
0 3 * * 0 cd /path/to/Backend && node scripts/backup_database.js --cleanup --keep=30
```

## 🚨 การแก้ไขปัญหา

### 1. ไม่พบ mongodump
```
❌ ไม่พบ mongodump กรุณาติดตั้ง MongoDB Tools
💡 ดาวน์โหลดได้จาก: https://www.mongodb.com/try/download/database-tools
```
**วิธีแก้:** ติดตั้ง MongoDB Tools ตามลิงก์ที่ให้

### 2. ไม่สามารถเชื่อมต่อฐานข้อมูล
```
❌ เกิดข้อผิดพลาดในการ backup: Authentication failed
```
**วิธีแก้:** ตรวจสอบ username/password ในไฟล์ script

### 3. ไม่มีสิทธิ์เขียนไฟล์
```
❌ เกิดข้อผิดพลาดในการ backup: EACCES: permission denied
```
**วิธีแก้:** ตรวจสอบสิทธิ์การเขียนใน folder scripts/

## 📞 การสนับสนุน

หากมีปัญหาในการใช้งาน กรุณาติดต่อทีมพัฒนา 