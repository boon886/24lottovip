# ฟังก์ชันที่บันทึก/อัพเดทข้อมูลลง `lotto_bills` Collection

## 📝 ฟังก์ชันที่บันทึกข้อมูลใหม่ (Create)

### 1. `savedataLogic` - betController.js (บรรทัด 379-620)

**หน้าที่:** บันทึกการแทงหวยใหม่ลง `lotto_bills` collection

**ตำแหน่ง:** `Backend/controllers/betController.js`

**โค้ดที่เกี่ยวข้อง:**
```javascript
// บรรทัด 439-454
// 7. สร้างและบันทึก LotteryBill
const lottobill = new LotteryBill({
  lottoId: realLotteryId,
  lottoPeriodId: body.idl,
  lottoname: lottodialy?.name || '',
  buyer: body.idu,  // ⚠️ ใช้ buyer แทน userId
  betTotal: totalBet,
  betResult: 0,
  betDiscount: 0,
  betRefund: 0,
  status: "open",
  createdAt: new Date(),
  note: "",
});

const savedBill = await lottobill.save(); // ✅ บันทึกลง lotto_bills
```

**ถูกเรียกจาก:**
- `betController.createBet` (บรรทัด 624) - POST /api/bets

**ข้อมูลที่บันทึก:**
- `lottoId` - ID ของหวย
- `lottoPeriodId` - ID ของรอบหวย
- `buyer` - ID ของผู้ซื้อ (⚠️ ใช้ `buyer` แทน `userId`)
- `betTotal` - ยอดแทงรวม
- `status` - สถานะ (open/closed)
- `createdAt` - วันที่สร้าง

---

## 🔄 ฟังก์ชันที่อัพเดทข้อมูล (Update)

### 2. `updateLottoBillDirect` - resultController.js (บรรทัด 663-699)

**หน้าที่:** อัพเดท `betResult`, `betRefund`, และ `status` ใน `lotto_bills` collection

**ตำแหน่ง:** `Backend/controllers/resultController.js`

**โค้ดที่เกี่ยวข้อง:**
```javascript
// บรรทัด 671-680
const billresult = await Lottobill.updateOne(
  { _id: lottoBillId },
  {
    $set: {
      betResult: betResult,
      betRefund: betRefund,
      status: "closed",
    },
  }
);
```

**ถูกเรียกจาก:**
- `resultController.inputResult` (บรรทัด 257, 272) - เมื่อตรวจผลหวย

**ข้อมูลที่อัพเดท:**
- `betResult` - ผลการแทง (1 = ถูกรางวัล, 0 = ไม่ถูกรางวัล)
- `betRefund` - จำนวนเงินที่ได้คืน
- `status` - เปลี่ยนเป็น "closed"

---

### 3. `resetResult` - resultController.js (บรรทัด 427-439)

**หน้าที่:** รีเซ็ตผลหวยใน `lotto_bills` collection

**ตำแหน่ง:** `Backend/controllers/resultController.js`

**โค้ดที่เกี่ยวข้อง:**
```javascript
// บรรทัด 427-439
const query = { _id: lsm.lottoBillId };
const update = {
  $set: {
    status: "open",
    betResult: 0,
  },
};

const result = await Lottobill.updateOne(query, update);
```

**ถูกเรียกจาก:**
- `resultController.resetResult` (บรรทัด 347) - เมื่อรีเซ็ตผลหวย

**ข้อมูลที่อัพเดท:**
- `status` - เปลี่ยนเป็น "open"
- `betResult` - รีเซ็ตเป็น 0

---

## ⚠️ หมายเหตุสำคัญ

1. **Field Name:** ใน `savedataLogic` ใช้ `buyer` แทน `userId` แต่ใน model ใหม่ใช้ `userId`
   - ต้องแก้ไข: เปลี่ยน `buyer: body.idu` เป็น `userId: body.idu`

2. **Field ที่ขาดหายไป:** ใน `savedataLogic` ไม่มี `lottoname` (เป็น Array) แต่ใน model ใหม่มี
   - ต้องแก้ไข: เพิ่ม `lottoname: lottodialy?.name || []` (เป็น Array)

3. **การอัพเดท:** ฟังก์ชัน `updateLottoBillDirect` อัพเดทเฉพาะ `betResult`, `betRefund`, `status`
   - อาจต้องเพิ่มการอัพเดท `betDiscount` ด้วย

---

## 📋 สรุป

| ฟังก์ชัน | Controller | Action | Collection |
|---------|-----------|--------|------------|
| `savedataLogic` | betController.js | Create | `lotto_bills` |
| `updateLottoBillDirect` | resultController.js | Update | `lotto_bills` |
| `resetResult` (ส่วนหนึ่ง) | resultController.js | Update | `lotto_bills` |

