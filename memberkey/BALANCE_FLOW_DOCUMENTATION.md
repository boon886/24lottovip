# เส้นทางการดึงข้อมูล Balance และแสดงผล User

## 📋 Flow Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│ 1. USER LOGIN (pages/index.vue)                               │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│ useLogin.js -> handleLogin()                                    │
│  • เรียก authService.login()                                   │
│  • รับ response: { success, data: { user, token } }            │
│  ⚠️ ปัญหา: user.balance จาก login อาจเป็นค่าเก่า (12250)      │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│ useAuthService.js -> login()                                    │
│  • POST /api/auth/login                                         │
│  • Response: { success, data: { user, token } }                │
│  • user.balance = 12250 (จากฐานข้อมูลที่ login response)       │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│ useLogin.js -> เก็บข้อมูล User                                  │
│  • userStore.user = user (balance = 12250)                     │
│  • localStorage.setItem('user', JSON.stringify(user))          │
│  ✅ แก้ไข: เพิ่ม refreshBalance() หลัง login                   │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│ userStore.refreshBalance() (แก้ไขใหม่)                         │
│  • GET /api/bets/balance?userId=6892f5a2d2e8681e7b69284f       │
│  • Response: { success, data: { balance: 169520, ... } }       │
│  • userStore.updateBalance(169520)                             │
│  • localStorage อัพเดทด้วย                                      │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│ 2. REDIRECT TO /main                                            │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│ layouts/default.vue -> onMounted()                              │
│  • initializeAuth() (โหลดจาก localStorage)                     │
│  • refreshBalance() (ดึง balance ล่าสุดจาก API)               │
└─────────────────────────────────────────────────────────────────┘
                          ↓
┌─────────────────────────────────────────────────────────────────┐
│ layouts/default.vue -> Template                                  │
│  • {{ formatCurrency(userStore.user?.balance || 0) }}          │
│  • แสดง: ฿169,520.00                                           │
└─────────────────────────────────────────────────────────────────┘
```

## 🔍 ขั้นตอนการแสดงผลข้อมูล User

### Step 1: Login Flow
```javascript
// pages/index.vue
handleLogin() 
  → useLogin.js -> handleLogin()
    → useAuthService.js -> login()
      → POST /api/auth/login
        → Response: { user: { balance: 12250 }, token }
    → userStore.user = user (balance = 12250) ⚠️
    → localStorage.setItem('user', ...) ⚠️
    → refreshBalance() ✅ (แก้ไขใหม่)
      → GET /api/bets/balance?userId=...
        → Response: { data: { balance: 169520 } }
      → userStore.updateBalance(169520) ✅
```

### Step 2: Page Load Flow
```javascript
// layouts/default.vue
onMounted()
  → initializeAuth()
    → localStorage.getItem('user') (balance = 169520 ✅)
    → userStore.user = JSON.parse(user)
  → refreshBalance()
    → GET /api/bets/balance?userId=...
    → userStore.updateBalance(169520) ✅
```

### Step 3: Display Flow
```javascript
// layouts/default.vue Template
{{ formatCurrency(userStore.user?.balance || 0) }}
  → userStore.user.balance = 169520
  → formatCurrency(169520)
  → "฿169,520.00"
```

## 🐛 ปัญหาที่พบและแก้ไข

### ปัญหาเดิม:
1. ❌ Login API ส่ง balance = 12250 (ข้อมูลเก่า)
2. ❌ ไม่มีการ refresh balance หลัง login
3. ❌ localStorage เก็บ balance = 12250
4. ❌ หน้าเว็บแสดง balance = 12250

### การแก้ไข:
1. ✅ เพิ่ม `refreshBalance()` หลัง login สำเร็จ (ใน useLogin.js)
2. ✅ เพิ่ม `refreshBalance()` ใน `default.vue` onMounted
3. ✅ ปรับปรุง `refreshBalance()` ให้รองรับหลาย response formats
4. ✅ เพิ่ม logging เพื่อ debug

## 📊 API Endpoints

### 1. Login API
```
POST /api/auth/login
Request: { username, password }
Response: {
  success: true,
  data: {
    user: {
      id: "6892f5a2d2e8681e7b69284f",
      username: "...",
      balance: 12250,  // ⚠️ อาจเป็นค่าเก่า
      ...
    },
    token: "..."
  }
}
```

### 2. Balance API
```
GET /api/bets/balance?userId=6892f5a2d2e8681e7b69284f
Response: {
  success: true,
  data: {
    balance: 169520,        // ✅ ค่าจริงจากฐานข้อมูล
    remainCredit: 169520,   // ✅ ใช้ค่านี้เป็นหลัก
    usedCredit: 0,
    totalCredit: 169520,
    userId: "6892f5a2d2e8681e7b69284f",
    username: "...",
    name: "..."
  }
}
```

## 📝 ไฟล์ที่เกี่ยวข้อง

### 1. Login Flow
- `pages/index.vue` - หน้า login
- `composables/useLogin.js` - Login logic
- `composables/useAuthService.js` - Auth API calls

### 2. Store Management
- `stores/user.ts` - User state management
  - `login()` - Login action
  - `refreshBalance()` - ดึง balance จาก API
  - `updateBalance()` - อัพเดท balance ใน store

### 3. Display
- `layouts/default.vue` - Layout ที่แสดง balance
- `utils/format.ts` - formatCurrency()

### 4. API Services
- `services/bet.ts` - betService.getBalance()

## ✅ Checklist การแก้ไข

- [x] เพิ่ม refreshBalance() หลัง login ใน useLogin.js
- [x] เพิ่ม refreshBalance() ใน default.vue onMounted
- [x] ปรับปรุง refreshBalance() ให้รองรับหลาย response formats
- [x] เพิ่ม logging เพื่อ debug
- [x] ใช้ remainCredit เป็นหลักตาม API spec

## 🎯 ผลลัพธ์ที่คาดหวัง

1. หลัง login: balance จะถูก refresh อัตโนมัติ → 169520
2. เมื่อเปิดหน้าเว็บ: balance จะถูก refresh อัตโนมัติ → 169520
3. หลังจาก submit bet: balance จะถูก refresh อัตโนมัติ
4. หน้าเว็บแสดง: **฿169,520.00** ✅

