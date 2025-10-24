# ระบบประมวลผลผลหวย

## คำอธิบาย
ระบบนี้ถูกออกแบบมาเพื่อประมวลผลผลหวยโดยอัตโนมัติ โดยจะ:
1. ดึงข้อมูลจาก `lotto_categories` และสร้าง array ของ `lottos._id`
2. ค้นหา `lotto_periods` ที่มี `lottoId` ตรงกับ array และ `day_round` เป็นวันนี้ และ `status` เป็น `closed`
3. บันทึกผลลัพธ์ลงไฟล์ JSON

## ไฟล์ที่เกี่ยวข้อง

### 1. `process_lottery_results.js`
- Script หลักสำหรับประมวลผลผลหวย
- ดึงข้อมูลจาก lotto_categories
- ค้นหา periods ที่ปิดแล้ว
- บันทึกผลลัพธ์

### 2. `test_lottery_data.js`
- Script สำหรับทดสอบและตรวจสอบข้อมูล
- แสดงข้อมูลทั้งหมดในฐานข้อมูล
- ใช้สำหรับ debug และตรวจสอบ

### 3. `run_lottery_processing.js`
- Script หลักสำหรับรันการประมวลผล
- รองรับ 2 โหมด: test และ process

## วิธีการใช้งาน

### 1. ทดสอบข้อมูลก่อน
```bash
cd Backend/scripts
node run_lottery_processing.js test
```

### 2. ประมวลผลผลหวย
```bash
cd Backend/scripts
node run_lottery_processing.js process
```

### 3. รัน script โดยตรง
```bash
# ทดสอบข้อมูล
node test_lottery_data.js

# ประมวลผลผลหวย
node process_lottery_results.js
```

## โครงสร้างข้อมูล

### LotteryCategory Schema
```javascript
{
  name: { th: String, en: String },
  sortOrder: Number,
  items: [
    {
      _id: ObjectId (ref: "lottos"),
      name: { th: String, en: String },
      sortOrder: Number
    }
  ]
}
```

### LotteryPeriod Schema
```javascript
{
  lottoId: ObjectId (ref: "lottos"),
  name: Object,
  round: Number,
  status: String,
  openAt: Date,
  closeAt: Date,
  detail: {},
  limit: {},
  result: {},
  day_rounds: String (YYYY-MM-DD)
}
```

## ผลลัพธ์

### ไฟล์ JSON ที่สร้างขึ้น
- ชื่อไฟล์: `lottery_results_YYYY-MM-DD_HH-mm-ss.json`
- ข้อมูล: array ของผลลัพธ์หวยที่ปิดแล้ว

### ตัวอย่างผลลัพธ์
```json
[
  {
    "periodId": "ObjectId",
    "lottoId": "ObjectId",
    "lottoName": "ชื่อหวย",
    "round": 1,
    "status": "closed",
    "dayRound": "2024-01-15",
    "result": {
      "numbers": ["123", "456", "789"]
    },
    "openAt": "2024-01-15T10:00:00.000Z",
    "closeAt": "2024-01-15T16:00:00.000Z"
  }
]
```

## การตั้งค่า

### การเชื่อมต่อฐานข้อมูล
- ใช้การเชื่อมต่อจาก `database.js`
- MongoDB: `mongodb://root:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@82.112.238.186:57017`
- Database: `mglotto`

### Timezone
- ใช้ `Asia/Bangkok` timezone
- วันที่ปัจจุบัน: `moment().tz('Asia/Bangkok').format('YYYY-MM-DD')`

## การแก้ไขปัญหา

### 1. ไม่พบ periods ที่ปิดแล้ว
- ตรวจสอบว่ามี periods สำหรับวันนี้หรือไม่
- ตรวจสอบ status ว่าเป็น "closed" หรือไม่
- ตรวจสอบ day_rounds ว่าตรงกับวันนี้หรือไม่

### 2. ไม่พบ lottery IDs
- ตรวจสอบ lotto_categories ว่ามีข้อมูลหรือไม่
- ตรวจสอบ items ในแต่ละ category

### 3. ข้อผิดพลาดการเชื่อมต่อฐานข้อมูล
- ตรวจสอบการเชื่อมต่ออินเทอร์เน็ต
- ตรวจสอบ credentials ของฐานข้อมูล

## การพัฒนาเพิ่มเติม

### 1. เพิ่มการแจ้งเตือน
- ส่ง email เมื่อประมวลผลเสร็จ
- ส่ง notification ไปยัง LINE หรือ Slack

### 2. เพิ่มการบันทึกลงฐานข้อมูล
- สร้าง collection ใหม่สำหรับเก็บผลลัพธ์
- เพิ่ม timestamp และ metadata

### 3. เพิ่มการประมวลผลแบบ batch
- ประมวลผลหลายวันพร้อมกัน
- เพิ่มการประมวลผลย้อนหลัง

## หมายเหตุ
- Script นี้ใช้ moment-timezone สำหรับจัดการ timezone
- ผลลัพธ์จะถูกบันทึกเป็นไฟล์ JSON ในโฟลเดอร์เดียวกับ script
- ควรรัน script ทุกวันหลังจาก periods ปิดแล้ว 