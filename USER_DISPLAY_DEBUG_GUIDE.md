# 🔍 Debug Guide - การแก้ไขปัญหาแสดงข้อมูลผู้ใช้

## 🚨 ปัญหาที่พบ
หน้า lottery-betting ไม่แสดงชื่อผู้ใช้และเครดิต แม้ว่า CORS จะใช้งานได้แล้ว

## ✅ การแก้ไขที่ทำแล้ว

### 1. แก้ไขการแสดงข้อมูลผู้ใช้
**ไฟล์:** `/memberauto/app/lottery-betting/page.tsx`

- เปลี่ยนจาก `currentUser` เป็น `(externalUser || currentUser)`
- เพิ่มการ debug logging เพื่อติดตามการทำงาน
- เพิ่มการแสดง debug info ใน UI

### 2. เพิ่มการ Debug Logging
```typescript
// ในส่วน ensureUserByUsername
console.log("🔄 Ensuring user via external params username:", lud);
const ensured = await memberUserService.ensureUserByUsername(lud, lud);
console.log("📊 API Response:", ensured);

// ในส่วน localStorage
console.log("🔍 Checking localStorage for ext_user:", raw);
console.log("📦 Parsed localStorage data:", eu);
console.log("🔄 Restoring external user from localStorage:", userData);
```

### 3. เพิ่ม Debug Info ใน UI
```typescript
{/* Debug info */}
<div className="mb-2 p-2 bg-black/20 rounded text-xs text-green-200">
  <div>🔍 Debug Info:</div>
  <div>External User: {externalUser ? '✅' : '❌'}</div>
  <div>Current User: {currentUser ? '✅' : '❌'}</div>
  <div>External User ID: {externalUser?.id || 'N/A'}</div>
  <div>External User Name: {externalUser?.name || externalUser?.username || 'N/A'}</div>
  <div>External User Credit: {externalUser?.remainCredit || 'N/A'}</div>
</div>
```

## 🧪 การทดสอบ

### 1. ตรวจสอบ Console Logs
เปิด Developer Tools และดู Console logs:

**Expected Logs:**
```
🔄 Ensuring user via external params username: U1f59d72c88743454ffacbe2268a642f1
📊 API Response: { id: "...", username: "...", name: "...", remainCredit: 0 }
📝 Setting external user data: { id: "...", username: "...", name: "...", remainCredit: 0 }
💾 Saved to localStorage: { ... }
✅ External user ensured: { ... }
```

### 2. ตรวจสอบ Debug Info ใน UI
ในหน้าเว็บควรแสดง:
- External User: ✅
- External User ID: [ID ของผู้ใช้]
- External User Name: [ชื่อผู้ใช้]
- External User Credit: [ยอดเครดิต]

### 3. ตรวจสอบ localStorage
```javascript
// ใน Browser Console
console.log(localStorage.getItem('ext_user'));
```

## 🔍 การ Debug เพิ่มเติม

### หากยังไม่แสดงข้อมูล:

#### 1. ตรวจสอบ API Response
```bash
curl -X POST https://api.ultra7.uk/api/users/ensure \
  -H "Content-Type: application/json" \
  -d '{"username": "U1f59d72c88743454ffacbe2268a642f1", "name": "U1f59d72c88743454ffacbe2268a642f1"}'
```

#### 2. ตรวจสอบ Network Tab
- เปิด Developer Tools > Network
- ดู API call `/api/users/ensure`
- ตรวจสอบ Response status และ data

#### 3. ตรวจสอบ State Updates
```javascript
// ใน Browser Console
console.log('External User State:', window.externalUser);
```

## 🚀 ขั้นตอนการแก้ไข

### หาก API Response ไม่ถูกต้อง:
1. ตรวจสอบ Backend `/api/users/ensure` endpoint
2. ตรวจสอบการสร้างผู้ใช้ในฐานข้อมูล
3. ตรวจสอบการส่งข้อมูลกลับ

### หาก State ไม่อัปเดต:
1. ตรวจสอบ React state updates
2. ตรวจสอบ useEffect dependencies
3. ตรวจสอบ localStorage data

### หาก UI ไม่แสดง:
1. ตรวจสอบ conditional rendering
2. ตรวจสอบ CSS classes
3. ตรวจสอบ component structure

## 📋 Checklist การทดสอบ

- [ ] Console logs แสดงการเรียก API
- [ ] API response มีข้อมูลผู้ใช้
- [ ] externalUser state อัปเดต
- [ ] localStorage บันทึกข้อมูล
- [ ] UI แสดงข้อมูลผู้ใช้
- [ ] Debug info แสดงสถานะถูกต้อง

## 🎯 ผลลัพธ์ที่คาดหวัง

หลังจากแก้ไขแล้ว:
- ✅ **แสดงชื่อผู้ใช้** จาก LINE User ID
- ✅ **แสดงยอดเครดิต** จาก API
- ✅ **แสดงข้อมูลเพิ่มเติม** เช่น ID, สถานะ
- ✅ **Auto refresh** ข้อมูลทุก 30 วินาที
- ✅ **Debug info** แสดงสถานะการทำงาน

## 📞 หากยังมีปัญหา

1. ตรวจสอบ Console logs ทั้งหมด
2. ตรวจสอบ Network requests
3. ตรวจสอบ localStorage data
4. ตรวจสอบ React DevTools
5. ตรวจสอบ Backend logs
