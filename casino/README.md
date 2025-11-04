# Casino Web Application

โปรเจกต์ Node.js สำหรับเว็บแอปพลิเคชันคาสิโน

## 📋 คุณสมบัติ

- 🌐 หน้าเว็บที่สวยงามและ responsive
- 📡 API Health Check endpoint
- 🎨 Modern UI design
- ⚡ Express.js server
- 📱 รองรับ mobile devices
- 🗄️ MongoDB database connection

## 📦 การติดตั้ง

1. **ติดตั้ง dependencies**
```bash
cd casino
npm install
```

2. **สร้างไฟล์ `.env`** (คัดลอกจาก `env.example`)
```bash
cp env.example .env
```

หรือสร้างไฟล์ `.env` ด้วยตนเอง:
```env
# Server Configuration
PORT=3006
NODE_ENV=development

# MongoDB Configuration
DATABASE_URL=mongodb://myAdminUser:cg9jwxzrco7ibf90@84.247.146.120:27017/
DATABASE_NAME=max_lotto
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

Server จะรันที่ `http://localhost:3006` (หรือตาม PORT ที่กำหนดใน `.env`)

## 📁 โครงสร้างโปรเจกต์

```
casino/
├── config/
│   └── database.js        # MongoDB connection configuration
├── public/
│   ├── css/
│   │   └── style.css      # Stylesheet
│   └── js/
│       └── main.js        # JavaScript
├── views/
│   ├── index.html         # หน้าหลัก
│   └── 404.html           # หน้า 404
├── server.js              # Main server file
├── package.json           # Dependencies
├── env.example            # Environment variables example
└── README.md              # Documentation
```

## 📚 API Endpoints

### Health Check
```
GET /api/health
```

Response:
```json
{
  "success": true,
  "message": "Casino Web Server is running",
  "timestamp": "2025-01-XX...",
  "port": 3006,
  "database": {
    "status": "connected",
    "connected": true,
    "name": "max_lotto"
  }
}
```

## 🎨 การใช้งาน

1. เปิด browser และไปที่ `http://localhost:3006`
2. หน้าเว็บจะแสดงข้อมูลและตรวจสอบ API status อัตโนมัติ
3. สามารถดู API health ได้ที่ `/api/health`
4. Health check จะแสดงสถานะการเชื่อมต่อ MongoDB ด้วย

## 🗄️ Database Configuration

โปรเจกต์นี้เชื่อมต่อกับ MongoDB โดยใช้:
- **Database URL**: `mongodb://myAdminUser:cg9jwxzrco7ibf90@84.247.146.120:27017/`
- **Database Name**: `max_lotto`

การเชื่อมต่อจะทำอัตโนมัติเมื่อ server เริ่มทำงาน และจะแสดงสถานะใน console และ health check endpoint

## 📝 License

MIT

