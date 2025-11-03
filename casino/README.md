# AMBSuperAPI Integration

โปรเจค Node.js สำหรับการเชื่อมต่อกับ AMBSuperAPI สำหรับเกมคาสิโน, ระบบกระเป๋าเงิน และการจัดการผู้ใช้

## 📋 คุณสมบัติ

- 🎰 **Casino Games** - เกมสล็อต, เกมโต๊ะ, Live Casino
- 💳 **Seamless Wallet** - ระบบกระเป๋าเงินแบบรวม
- 💰 **Transfer Wallet** - ระบบโอนเงิน
- 👥 **User Management** - จัดการข้อมูลผู้ใช้
- 🔐 **Secure Authentication** - Basic Auth และ API Key support
- 🌍 **Multi-Language** - รองรับหลายภาษาและสกุลเงิน

## 📦 การติดตั้ง

1. **Clone หรือเข้าสู่โฟลเดอร์โปรเจค**
```bash
cd casino
```

2. **ติดตั้ง dependencies**
```bash
npm install
```

3. **สร้างไฟล์ `.env`** (คัดลอกจาก `.env.example`)
```bash
cp .env.example .env
```

4. **ตั้งค่าคอนฟิกใน `.env`**
```env
# AMBSuperAPI Configuration
# Production: https://api.hentory.io
# Staging: https://test.ambsuperapi.com
AMB_API_BASE_URL=https://test.ambsuperapi.com
AMB_AGENT_USERNAME=lottopjoe
AMB_API_KEY=your_api_key_here

# Server Configuration
PORT=3005
NODE_ENV=development

# Language and Currency (default)
DEFAULT_LANGUAGE=th
DEFAULT_CURRENCY=THB
```

## 🚀 การรัน

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

Server จะรันที่ `http://localhost:3005`

## 📚 API Endpoints

### Health Check
```
GET /health
```

### 🎰 Games API

#### ดึงรายการเกมทั้งหมด
```
GET /api/games
Query Parameters:
  - category: slots, table, live (optional)
  - provider: provider name (optional)
  - language: th, en, etc. (optional)
```

#### ดึงรายละเอียดเกม
```
GET /api/games/:gameId
Query Parameters:
  - language: th, en, etc. (optional)
```

#### เปิดเกม
```
POST /api/games/launch
Body:
{
  "userId": "user123",
  "gameId": "game456",
  "language": "th",
  "currency": "THB",
  "mode": "real" // หรือ "demo"
}
```

#### ปิด session เกม
```
POST /api/games/session/:sessionId/close
```

#### ตรวจสอบสถานะ session
```
GET /api/games/session/:sessionId
```

#### ดึงรายการ providers
```
GET /api/games/providers/list
```

### 💳 Wallet API

#### ดึงยอดเงิน
```
GET /api/wallet/balance/:userId
```

#### ฝากเงิน
```
POST /api/wallet/deposit
Body:
{
  "userId": "user123",
  "amount": 1000,
  "currency": "THB",
  "transactionId": "txn_123456",
  "description": "Deposit"
}
```

#### ถอนเงิน
```
POST /api/wallet/withdraw
Body:
{
  "userId": "user123",
  "amount": 500,
  "currency": "THB",
  "transactionId": "txn_123457",
  "description": "Withdrawal"
}
```

#### ตรวจสอบสถานะ transaction
```
GET /api/wallet/transaction/:transactionId
```

#### ดึงประวัติการทำธุรกรรม
```
GET /api/wallet/transactions
Query Parameters:
  - userId: user ID (optional)
  - startDate: YYYY-MM-DD (optional)
  - endDate: YYYY-MM-DD (optional)
  - limit: number (optional)
  - offset: number (optional)
```

#### ยืนยัน transaction
```
POST /api/wallet/transaction/:transactionId/confirm
Body:
{
  "status": "success" // หรือ "failed"
}
```

### 💰 Transfer API

#### โอนเงิน
```
POST /api/transfer
Body:
{
  "fromUserId": "user123",
  "toUserId": "user456",
  "amount": 500,
  "currency": "THB",
  "transactionId": "txn_123458",
  "description": "Transfer"
}
```

#### ตรวจสอบสถานะการโอนเงิน
```
GET /api/transfer/:transactionId
```

#### ดึงประวัติการโอนเงิน
```
GET /api/transfer/history/list
Query Parameters:
  - userId: user ID (optional)
  - startDate: YYYY-MM-DD (optional)
  - endDate: YYYY-MM-DD (optional)
  - limit: number (optional)
  - offset: number (optional)
  - type: transfer type (optional)
```

#### ยกเลิกการโอนเงิน
```
POST /api/transfer/:transactionId/cancel
```

### 👥 Users API

#### สร้างผู้ใช้ใหม่
```
POST /api/users
Body:
{
  "username": "testuser",
  "password": "password123",
  "email": "test@example.com",
  "currency": "THB",
  "language": "th"
}
```

#### ดึงข้อมูลผู้ใช้
```
GET /api/users/:userId
```

#### อัพเดทข้อมูลผู้ใช้
```
PUT /api/users/:userId
Body:
{
  "email": "newemail@example.com",
  "currency": "USD"
}
```

#### ลบผู้ใช้
```
DELETE /api/users/:userId
```

#### เข้าสู่ระบบ
```
POST /api/users/login
Body:
{
  "username": "testuser",
  "password": "password123"
}
```

#### ออกจากระบบ
```
POST /api/users/:userId/logout
```

#### ดึงรายการผู้ใช้ทั้งหมด
```
GET /api/users
Query Parameters:
  - limit: number (optional)
  - offset: number (optional)
  - search: search term (optional)
```

#### ตรวจสอบสถานะผู้ใช้
```
GET /api/users/:userId/status
```

## 🔐 Authentication

API ใช้ **Basic Authentication** ตามเอกสาร AMBSuperAPI

### Format
ตามเอกสาร: `Authorization: Basic Base64(agent_username:x-api-key)`

### ตัวอย่าง
- Agent Username: `lottopjoe`
- API Key: `f1e1283c-5ba8-44de-9caf-efea1e3c7937`
- สร้าง string: `lottopjoe:f1e1283c-5ba8-44de-9caf-efea1e3c7937`
- Encode เป็น Base64: `bG90dG9wam9lOmYxZTEyODNjLTViYTgtNDRkZS05Y2FmLWVmZWExZTNjNzkzNw==`
- Header: `Authorization: Basic bG90dG9wam9lOmYxZTEyODNjLTViYTgtNDRkZS05Y2FmLWVmZWExZTNjNzkzNw==`

โค้ดจะสร้าง Authorization header อัตโนมัติจากค่าใน `.env` (AMB_AGENT_USERNAME และ AMB_API_KEY)

**หมายเหตุ:** Route `/api/users/login` ไม่ต้องใช้ authentication

**API Server URLs:**
- Production: `https://api.hentory.io`
- Staging: `https://test.ambsuperapi.com`

## 📁 โครงสร้างโปรเจค

```
casino/
├── config/
│   └── config.js           # Configuration
├── controllers/
│   ├── gameController.js   # Game controller
│   ├── walletController.js # Wallet controller
│   ├── transferController.js # Transfer controller
│   └── userController.js   # User controller
├── middleware/
│   └── auth.js             # Authentication middleware
├── routes/
│   ├── gameRoutes.js       # Game routes
│   ├── walletRoutes.js     # Wallet routes
│   ├── transferRoutes.js   # Transfer routes
│   └── userRoutes.js       # User routes
├── services/
│   ├── apiClient.js        # API client
│   ├── gameService.js      # Game service
│   ├── walletService.js    # Wallet service
│   ├── transferService.js  # Transfer service
│   └── userService.js      # User service
├── .env                    # Environment variables (ไม่ commit)
├── .env.example            # Environment variables example
├── .gitignore
├── package.json
├── server.js               # Main server file
└── README.md
```

## 🔧 Configuration

แก้ไขไฟล์ `config/config.js` หรือ `.env` เพื่อตั้งค่าต่างๆ:

- `AMB_API_BASE_URL`: URL ของ AMBSuperAPI (Production: `https://api.hentory.io`, Staging: `https://test.ambsuperapi.com`)
- `AMB_AGENT_USERNAME`: Agent Username (เช่น `lottopjoe`)
- `AMB_API_KEY`: API Key (x-api-key จาก AMBSuperAPI)
- `PORT`: Port ที่จะรัน server (default: 3005)
- `DEFAULT_LANGUAGE`: ภาษาเริ่มต้น (default: th)
- `DEFAULT_CURRENCY`: สกุลเงินเริ่มต้น (default: THB)

## 📝 ตัวอย่างการใช้งาน

### ตัวอย่าง: เปิดเกม
```javascript
const axios = require('axios');

const response = await axios.post('http://localhost:3005/api/games/launch', {
  userId: 'user123',
  gameId: 'game456',
  language: 'th',
  currency: 'THB',
  mode: 'real'
}, {
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY'
  }
});

console.log(response.data);
```

### ตัวอย่าง: ฝากเงิน
```javascript
const response = await axios.post('http://localhost:3005/api/wallet/deposit', {
  userId: 'user123',
  amount: 1000,
  currency: 'THB',
  transactionId: 'txn_' + Date.now(),
  description: 'Deposit'
}, {
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY'
  }
});

console.log(response.data);
```

## 🐛 Troubleshooting

### ปัญหา: Connection refused
- ตรวจสอบว่า AMBSuperAPI base URL ถูกต้อง
- ตรวจสอบ network connection

### ปัญหา: Authentication failed
- ตรวจสอบ API Key และ API Secret ใน `.env`
- ตรวจสอบว่าส่ง header Authorization ถูกต้อง

### ปัญหา: Endpoint not found
- ตรวจสอบว่า route path ถูกต้อง
- ตรวจสอบว่า server รันอยู่

## 📄 License

MIT

## 👥 ผู้พัฒนา

สร้างสำหรับการเชื่อมต่อ AMBSuperAPI

