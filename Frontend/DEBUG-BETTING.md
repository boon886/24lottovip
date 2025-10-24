# คู่มือแก้ไขปัญหาการแทงหวยที่ไม่ทำงาน

## ปัญหา: กดปุ่ม "ยืนยันการแทง" แล้วไม่เกิดอะไรขึ้น

### วิธีการตรวจสอบ

1. **เปิด Chrome DevTools**
   - กด F12 หรือ Ctrl+Shift+I
   - ไปที่แท็บ Console

2. **ตรวจสอบค่าต่างๆ ก่อนกดปุ่ม**
   - เปิด Console แล้วพิมพ์:
   ```javascript
   console.log("=== ตรวจสอบสถานะระบบ ===");
   console.log("selectedNumbers:", window.selectedNumbers);
   console.log("userId:", window.userId);
   console.log("remainCredit:", window.remainCredit);
   console.log("isPlacingBet:", window.isPlacingBet);
   ```

3. **ตรวจสอบ Local Storage**
   - ไปที่แท็บ Application > Local Storage
   - หา key: `userId`
   - ค่าควรเป็น: `"67f8882a88a5c1e1a857bdda"`

4. **ตรวจสอบ Console Log หลังกดปุ่ม**
   - หาข้อความที่ขึ้นต้นด้วย `🔍 เริ่มต้นฟังก์ชัน handlePlaceBet`
   - ดูว่าฟังก์ชันถูกเรียกใช้หรือไม่

5. **ใช้ปุ่ม "ดูสถานะระบบ"**
   - ถ้าปุ่มยืนยันการแทงไม่ทำงาน จะมีปุ่มสีส้ม "ดูสถานะระบบ" ปรากฏขึ้น
   - กดปุ่มนี้เพื่อดูข้อมูลการดีบัก
   - ข้อมูลจะแสดงทั้งใน toast และ console

## สาเหตุที่เป็นไปได้

### 1. ไม่ได้เลือกเลขที่จะแทง
**อาการ:** ไม่มี log `🔍 เริ่มต้นฟังก์ชัน handlePlaceBet`
**แก้ไข:** 
- ตรวจสอบว่าได้เลือกเลขแล้วหรือไม่
- ดูที่ส่วนซ้ายของหน้าจอว่ามี "รายการที่จะแทง" หรือไม่

### 2. ไม่ได้เข้าสู่ระบบ
**อาการ:** มี log `❌ ไม่มี userId`
**แก้ไข:**
- ตรวจสอบ Local Storage ว่ามี userId หรือไม่
- ถ้าไม่มี ให้เปิด Console และรัน:
```javascript
localStorage.setItem('userId', '67f8882a88a5c1e1a857bdda');
window.location.reload();
```

### 3. ยอดเงินไม่เพียงพอ
**อาการ:** มี log `❌ ยอดเงินไม่เพียงพอ`
**แก้ไข:**
- ตรวจสอบยอดเงินคงเหลือที่แสดงในหน้าจอ
- ลองลดจำนวนเงินที่แทง

### 4. ปัญหาการเชื่อมต่อ API
**อาการ:** มี log `❌ Error placing bet:`
**แก้ไข:**
- ตรวจสอบว่า Backend ทำงานอยู่หรือไม่
- ตรวจสอบ Network tab ใน DevTools
- ดูว่า API call ไปที่ `http://localhost:3001/api/bet/create` หรือไม่

### 5. ปัญหา JavaScript Error
**อาการ:** มี error สีแดงใน Console
**แก้ไข:**
- ตรวจสอบข้อความ error
- ลองรีเฟรชหน้าเว็บ

## วิธีแก้ไขเฉพาะกิจ

### Reset ระบบ
```javascript
// ลบข้อมูลทั้งหมดใน Local Storage
localStorage.clear();

// ตั้งค่าใหม่
localStorage.setItem('userId', '67f8882a88a5c1e1a857bdda');

// รีเฟรชหน้าเว็บ
window.location.reload();
```

### ตรวจสอบข้อมูลผู้ใช้
```javascript
// ดูข้อมูลผู้ใช้ปัจจุบัน
fetch('http://localhost:3001/api/bet/balance', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    userId: '67f8882a88a5c1e1a857bdda'
  })
})
.then(response => response.json())
.then(data => {
  console.log('ข้อมูลผู้ใช้:', data);
})
.catch(error => {
  console.error('Error:', error);
});
```

### ทดสอบการแทงหวยแบบง่าย
```javascript
// ทดสอบการแทงหวย
fetch('http://localhost:3001/api/bet/create', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    userId: '67f8882a88a5c1e1a857bdda',
    lotteryId: '1',
    lotteryName: 'ทดสอบ',
    drawDate: new Date().toISOString().split('T')[0],
    items: [{
      type: '2-digit-top',
      number: '12',
      amount: 10,
      category: '2-digit',
      label: '2 ตัวบน',
      potentialWinning: 900,
      rate: 90
    }],
    totalAmount: 10,
    potentialWinnings: 900
  })
})
.then(response => response.json())
.then(data => {
  console.log('ผลการแทงหวย:', data);
})
.catch(error => {
  console.error('Error:', error);
});
```

## ข้อควรจำ

1. **ตรวจสอบ Backend ให้ทำงาน:** `npm start` ใน folder Backend
2. **ตรวจสอบ Frontend ให้ทำงาน:** `npm run dev` ใน folder Frontend
3. **ตรวจสอบ Console เสมอ** เมื่อเกิดปัญหา
4. **ใช้ข้อมูลจริง** userId = `67f8882a88a5c1e1a857bdda`

## ติดต่อสำหรับการช่วยเหลือ

ถ้าปัญหายังไม่หายให้:
1. ส่งภาพหน้าจอ Console
2. ส่งขั้นตอนที่ทำก่อนเกิดปัญหา
3. ระบุ Browser และ Version ที่ใช้ 