# สรุปการแก้ไขสคริปต์ Fixes

## 🐛 ปัญหาที่พบ
ไฟล์สคริปต์ในโฟลเดอร์ `fixes/` ไม่สามารถรันได้เนื่องจาก path ของ import ไม่ถูกต้อง

### ข้อผิดพลาด
```
Error: Cannot find module './models/User'
```

## ✅ การแก้ไข

### 1. แก้ไขไฟล์ `fix_user_rates.js`
**ปัญหา:** Import path ไม่ถูกต้อง
```javascript
// เดิม (ผิด)
const User = require('./models/User');

// แก้ไข (ถูกต้อง)
const User = require('../../models/User');
```

### 2. แก้ไขไฟล์ `fix_orphaned_users.js`
**ปัญหา:** Import path ไม่ถูกต้อง
```javascript
// เดิม (ผิด)
const User = require('./models/User');

// แก้ไข (ถูกต้อง)
const User = require('../../models/User');
```

### 3. แก้ไขไฟล์ `fix_bet_types_in_summary.js`
**ปัญหา:** Import path ไม่ถูกต้อง
```javascript
// เดิม (ผิด)
const LotteryBillSummary = require('./models/LotteryBillSummary');

// แก้ไข (ถูกต้อง)
const LotteryBillSummary = require('../../models/LotteryBillSummary');
```

### 4. แก้ไขไฟล์ `fix_billsumaries_issue.js`
**ปัญหา:** Import path และ database connection ไม่ถูกต้อง
```javascript
// เดิม (ผิด)
const LotteryBill = require('./models/LotteryBill');
const LotteryBillSummary = require('./models/LotteryBillSummary');
const LotteryPeriod = require('./models/LotteryPeriod');

mongoose.connect('mongodb://localhost:27017/mglotto', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

// แก้ไข (ถูกต้อง)
const LotteryBill = require('../../models/LotteryBill');
const LotteryBillSummary = require('../../models/LotteryBillSummary');
const LotteryPeriod = require('../../models/LotteryPeriod');

mongoose.connect('mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017', {
    'dbName': 'mglotto'
});
```

### 5. แก้ไขไฟล์ `fix_upline_data.js`
**ปัญหา:** Import path ไม่ถูกต้อง
```javascript
// เดิม (ผิด)
const connectDB = require('./config/database');
const User = require('./models/User');
const PayRate = require('./models/PayRate');
const Lottery = require('./models/Lottery');

// แก้ไข (ถูกต้อง)
const connectDB = require('../../config/database');
const User = require('../../models/User');
const PayRate = require('../../models/PayRate');
const Lottery = require('../../models/Lottery');
```

## 🧪 การทดสอบ

### ทดสอบ Preview Mode
```bash
# ทดสอบ fix_user_rates.js
node scripts/fixes/fix_user_rates.js --preview

# ทดสอบ fix_orphaned_users.js
node scripts/fixes/fix_orphaned_users.js --preview

# ทดสอบ fix_bet_types_in_summary.js
node scripts/fixes/fix_bet_types_in_summary.js

# ทดสอบ fix_billsumaries_issue.js
node scripts/fixes/fix_billsumaries_issue.js

# ทดสอบ fix_upline_data.js
node scripts/fixes/fix_upline_data.js
```

### ผลลัพธ์การทดสอบ
- ✅ เชื่อมต่อฐานข้อมูลสำเร็จ
- ✅ ดึงข้อมูล users ได้
- ✅ แสดงผลการตรวจสอบได้
- ✅ ปิดการเชื่อมต่อฐานข้อมูลสำเร็จ

## 📋 ฟีเจอร์ของสคริปต์

### fix_user_rates.js
- **วัตถุประสงค์:** คัดลอก shareRates และ payRates จาก parent ของ user
- **เงื่อนไข:** Admin จะไม่ถูกแก้ไข
- **โหมด:** `--preview` (ดูผล), `--fix` (แก้ไขจริง)

### fix_orphaned_users.js
- **วัตถุประสงค์:** เพิ่ม shareRates และ payRates ให้กับ users ที่ไม่มี parent
- **เงื่อนไข:** ใช้ข้อมูลจาก admin user เป็นอ้างอิง
- **โหมด:** `--preview` (ดูผล), `--fix` (แก้ไขจริง)

### fix_bet_types_in_summary.js
- **วัตถุประสงค์:** แก้ไข typeofbet ใน lotto_billsumaries ให้เป็นภาษาไทย
- **เงื่อนไข:** แปลงจากภาษาอังกฤษเป็นภาษาไทย
- **โหมด:** รันทันที (ไม่มี preview)

### fix_billsumaries_issue.js
- **วัตถุประสงค์:** แก้ไขปัญหาการบันทึกข้อมูลใน lotto_billsumaries
- **เงื่อนไข:** เพิ่ม bills ที่หายไปใน summary
- **โหมด:** รันทันที (ไม่มี preview)

### fix_upline_data.js
- **วัตถุประสงค์:** แก้ไขข้อมูล upline และเพิ่ม rates ให้ users
- **เงื่อนไข:** ใช้ข้อมูลจาก PayRate และ Lottery
- **โหมด:** รันทันที (ไม่มี preview)

## 🚀 วิธีใช้งาน

### แก้ไข Rates ของผู้ใช้
```bash
# ดู preview
node scripts/fixes/fix_user_rates.js --preview

# แก้ไขจริง
node scripts/fixes/fix_user_rates.js --fix
```

### แก้ไข Orphaned Users
```bash
# ดู preview
node scripts/fixes/fix_orphaned_users.js --preview

# แก้ไขจริง
node scripts/fixes/fix_orphaned_users.js --fix
```

### แก้ไข Bet Types ใน Summary
```bash
node scripts/fixes/fix_bet_types_in_summary.js
```

### แก้ไข Billsumaries Issue
```bash
node scripts/fixes/fix_billsumaries_issue.js
```

### แก้ไข Upline Data
```bash
node scripts/fixes/fix_upline_data.js
```

### แสดงความช่วยเหลือ
```bash
node scripts/fixes/fix_user_rates.js --help
node scripts/fixes/fix_orphaned_users.js --help
```

## 📊 สถานะปัจจุบัน
- ✅ `fix_user_rates.js` - ใช้งานได้
- ✅ `fix_orphaned_users.js` - ใช้งานได้
- ✅ `fix_bet_types_in_summary.js` - ใช้งานได้
- ✅ `fix_billsumaries_issue.js` - ใช้งานได้
- ✅ `fix_upline_data.js` - ใช้งานได้
- ✅ การเชื่อมต่อฐานข้อมูล - ทำงานปกติ
- ✅ การแสดงผล - ทำงานปกติ

## 📝 หมายเหตุ
- ควรรันสคริปต์จากโฟลเดอร์ `Backend` เท่านั้น
- ควรใช้ `--preview` ก่อน `--fix` เพื่อดูผลลัพธ์
- สคริปต์จะข้าม admin users โดยอัตโนมัติ 