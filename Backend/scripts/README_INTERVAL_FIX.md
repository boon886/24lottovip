# Interval Fix Scripts

Scripts สำหรับแก้ไขข้อมูล interval ในฐานข้อมูล lottos collection

## Scripts ที่มี

### 1. check_intervals.js
ตรวจสอบข้อมูล interval ปัจจุบันในฐานข้อมูล

```bash
node Backend/scripts/check_intervals.js
```

**ผลลัพธ์:**
- แสดงสรุปจำนวน interval แต่ละประเภท
- แสดงรายละเอียดหวยในแต่ละ interval
- ตรวจสอบปัญหาที่อาจเกิดขึ้น

### 2. fix_interval_spelling.js
แก้ไขการสะกดจาก "daily" เป็น "dialy" เท่านั้น

```bash
node Backend/scripts/fix_interval_spelling.js
```

**การทำงาน:**
- ค้นหา interval = "daily"
- เปลี่ยนเป็น "dialy"
- ไม่จัดการกับ "daily+1"

### 3. fix_all_intervals.js (แนะนำ)
แก้ไข interval ที่มี "daily" ทั้งหมด รวมถึง "+1"

```bash
node Backend/scripts/fix_all_intervals.js
```

**การทำงาน:**
- ค้นหาทุก interval ที่มี "daily"
- แก้ไข "daily" → "dialy"
- แก้ไข "daily+1" → "dialy+1"
- แสดงผลการอัปเดตแบบละเอียด

## วิธีใช้งาน

### ขั้นตอนที่ 1: ตรวจสอบข้อมูลปัจจุบัน
```bash
cd C:\MyProject_2025\mglotto_project
node Backend/scripts/check_intervals.js
```

### ขั้นตอนที่ 2: แก้ไขข้อมูล
```bash
node Backend/scripts/fix_all_intervals.js
```

### ขั้นตอนที่ 3: ตรวจสอบผลลัพธ์
```bash
node Backend/scripts/check_intervals.js
```

## ข้อมูลที่จะเปลี่ยน

| เดิม | ใหม่ |
|------|------|
| `daily` | `dialy` |
| `daily+1` | `dialy+1` |

## ความปลอดภัย

- Scripts จะแสดงข้อมูลก่อนและหลังการแก้ไข
- มีการ backup ข้อมูลเดิมใน `updatedAt` และ `updateBy`
- สามารถ rollback ได้หากจำเป็น

## หมายเหตุ

- Scripts จะใช้การเชื่อมต่อฐานข้อมูลจาก `process.env.MONGODB_URI`
- หากไม่มี environment variable จะใช้ `mongodb://localhost:27017/mglotto`
- ทำงานกับ collection `lottos` เท่านั้น



