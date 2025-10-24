# 🛠️ การแก้ไขปัญหา (Troubleshooting)

## ❌ ปัญหาที่พบบ่อยและวิธีแก้ไข

### 1. **localStorage SSR Error**

**ปัญหา:**
```
Error reading from localStorage: ReferenceError: window is not defined
```

**สาเหตุ:** 
Next.js ทำ Server-Side Rendering (SSR) และ `window` object ไม่มีอยู่ใน server

**✅ วิธีแก้ไข:** 
ได้แก้ไขแล้วใน `hooks/use-local-storage.ts` โดยเพิ่มการตรวจสอบ
```typescript
if (typeof window === 'undefined') {
  return initialValue
}
```

### 2. **Hydration Mismatch**

**ปัญหา:**
```
Warning: Text content did not match. Server: "0" Client: "15750"
```

**สาเหตุ:** 
Server และ Client render ได้ผลลัพธ์ต่างกัน

**✅ วิธีแก้ไข:**
- เพิ่ม `isMounted` state เพื่อรอให้ component mount เสร็จ
- ใช้ `suppressHydrationWarning={true}` ในส่วนที่มีข้อมูลจาก localStorage

### 3. **API Connection Error**

**ปัญหา:**
```
Failed to fetch user balance
```

**✅ วิธีตรวจสอบ:**
1. ตรวจสอบ Backend ทำงานหรือไม่
   ```bash
   cd Backend
   npm start
   ```

2. ตรวจสอบ URL ใน browser
   ```
   http://localhost:3000/api/bets/balance?userId=67f8882a88a5c1e1a857bdda
   ```

3. ตรวจสอบ CORS settings ใน Backend

### 4. **User Data Not Loading**

**ปัญหา:** ข้อมูลผู้ใช้ไม่แสดง

**✅ วิธีแก้ไข:**
1. เปิด Browser DevTools → Console
2. ตรวจสอบข้อความ log
3. ตรวจสอบ localStorage
   ```javascript
   localStorage.getItem('lottery_user_id')
   ```

4. ลบและตั้งค่าใหม่
   ```javascript
   localStorage.setItem('lottery_user_id', '67f8882a88a5c1e1a857bdda')
   ```

### 5. **Database Connection Issues**

**ปัญหา:** ไม่สามารถเชื่อมต่อฐานข้อมูลได้

**✅ วิธีตรวจสอบ:**
1. ตรวจสอบ MongoDB ทำงานหรือไม่
2. ตรวจสอบ connection string ใน `Backend/config/database.js`
3. ตรวจสอบ User มีอยู่ในฐานข้อมูลหรือไม่

---

## 🔧 คำสั่งสำหรับ Debug

### Frontend
```bash
# เปิด development mode
npm run dev

# เช็ค build
npm run build

# ดู logs แบบละเอียด
npm run dev -- --debug
```

### Backend
```bash
# เปิด development mode
npm run dev

# เช็ค database connection
node -e "require('./config/database')"

# ทดสอบ API
curl http://localhost:3000/api/bets/balance?userId=67f8882a88a5c1e1a857bdda
```

### Browser Console Commands
```javascript
// ดูข้อมูล localStorage
console.log(localStorage.getItem('lottery_user_id'))

// ล้าง localStorage
localStorage.clear()

// ตั้งค่า userId ใหม่
localStorage.setItem('lottery_user_id', '67f8882a88a5c1e1a857bdda')

// ทดสอบ API call
fetch('/api/bets/balance?userId=67f8882a88a5c1e1a857bdda')
  .then(r => r.json())
  .then(console.log)
```

---

## 📋 Checklist การตรวจสอบ

### ✅ Frontend
- [ ] Next.js dev server ทำงาน (port 4000)
- [ ] ไม่มี console errors
- [ ] localStorage มี `lottery_user_id`
- [ ] User data แสดงใน header
- [ ] Credit information แสดงครบถ้วน

### ✅ Backend  
- [ ] Node.js server ทำงาน (port 3000)
- [ ] MongoDB เชื่อมต่อได้
- [ ] API `/api/bets/balance` ทำงาน
- [ ] User document มีอยู่ในฐานข้อมูล
- [ ] CORS settings ถูกต้อง

### ✅ Database
- [ ] MongoDB ทำงาน
- [ ] Database และ collections มีอยู่
- [ ] User data มี remainCredit, usedCredit, totalCredit
- [ ] Connection string ถูกต้อง

---

## 🚨 Emergency Reset

หากระบบมีปัญหาให้ลองขั้นตอนนี้:

1. **ล้าง localStorage**
   ```javascript
   localStorage.clear()
   ```

2. **รีสตาร์ท Frontend**
   ```bash
   # Ctrl+C แล้ว
   npm run dev
   ```

3. **รีสตาร์ท Backend**
   ```bash
   # Ctrl+C แล้ว
   npm start
   ```

4. **รีเฟรชหน้าเว็บ** (F5 หรือ Ctrl+F5)

5. **ตั้งค่า userId ใหม่**
   ```javascript
   localStorage.setItem('lottery_user_id', '67f8882a88a5c1e1a857bdda')
   ```

---

## 📞 หากยังมีปัญหา

1. เปิด Browser DevTools → Console
2. Copy error messages ทั้งหมด
3. ตรวจสอบ Network tab
4. ส่งข้อมูล error มาขอความช่วยเหลือ

**ข้อมูลที่ควรแนบ:**
- Error messages จาก Console
- Screenshot หน้าจอ
- ผลลัพธ์จาก `localStorage.getItem('lottery_user_id')`
- Response จาก API calls ใน Network tab 