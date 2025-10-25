# Max Lotto LINE OA

Node.js project สำหรับเชื่อมต่อกับ LINE Official Account ของระบบ Max Lotto

## Features

- 🤖 LINE Bot API integration
- 🎰 ดูผลรางวัลหวยรัฐบาล
- 💰 ระบบแทงหวยออนไลน์
- 👤 สมัครสมาชิกและจัดการโปรไฟล์
- 📊 ตรวจสอบยอดเงินและประวัติ
- 🔔 การแจ้งเตือนอัตโนมัติ

## Installation

1. **Clone repository และเข้าไปในโฟลเดอร์**
   ```bash
   cd lineoa
   ```

2. **ติดตั้ง dependencies**
   ```bash
   npm install
   ```

3. **ตั้งค่า environment variables**
   ```bash
   cp .env.example .env
   ```
   แก้ไขไฟล์ `.env` และใส่ค่าที่ถูกต้อง

4. **รัน development server**
   ```bash
   npm run dev
   ```

## Environment Variables

### Required
- `LINE_CHANNEL_ACCESS_TOKEN` - Channel Access Token จาก LINE Developers
- `LINE_CHANNEL_SECRET` - Channel Secret จาก LINE Developers
- `Max Lotto_API_URL` - URL ของ Max Lotto API

### Optional
- `PORT` - Port สำหรับ server (default: 3000)
- `NODE_ENV` - Environment (development/production)
- `WEBHOOK_URL` - URL สำหรับ LINE webhook
- `DATABASE_URL` - URL ของ MongoDB (ถ้าต้องการ)
- `REDIS_URL` - URL ของ Redis (ถ้าต้องการ)

## LINE Bot Setup

1. **สร้าง LINE Developers Account**
   - ไปที่ https://developers.line.biz/
   - สร้าง Provider และ Channel ใหม่

2. **ตั้งค่า Webhook URL**
   ```
   https://your-domain.com/webhook
   ```

3. **เปิดใช้งาน Messaging API**
   - ใน LINE Developers Console
   - ไปที่ Messaging API tab
   - เปิดใช้งาน webhook

## API Endpoints

### Health Check
```
GET /health
```

### LINE Webhook
```
POST /webhook
```

## Commands

### ผู้ใช้ทั่วไป
- `ช่วย` - แสดงคำสั่งทั้งหมด
- `ผลรางวัล` - ดูผลหวยล่าสุด
- `งวด` - ดูงวดปัจจุบัน

### สมาชิก
- `สมัคร` - สมัครสมาชิก
- `เครดิต` - ดูยอดเงิน
- `แทง เลข จำนวน` - แทงหวย
- `ประวัติ` - ดูประวัติการแทง

### ตัวอย่างการใช้งาน
```
แทง 123 100
ผล 01/01/2024
เครดิต
```

## Project Structure

```
lineoa/
├── app.js                 # Main application file
├── package.json           # Dependencies และ scripts
├── .env.example          # Environment variables template
├── config/               # Configuration files
│   ├── line-config.js    # LINE Bot configuration
│   └── Max Lotto-api.js    # Max Lotto API helper
├── handlers/             # Event handlers
│   ├── message-handler.js # Message handling
│   └── webhook-handler.js # Webhook events
└── utils/               # Utility functions
    ├── responses.js     # Response formatting
    └── commands.js      # Command parsing
```

## Development

### รัน development server
```bash
npm run dev
```

### รัน production server
```bash
npm start
```

### รัน tests
```bash
npm test
```

## Deployment

### Docker
สร้าง Dockerfile:
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 3000

CMD ["npm", "start"]
```

### Dokploy
1. สร้าง project ใหม่ใน Dokploy
2. เลือก repository และ branch
3. ตั้งค่า environment variables
4. Deploy

## Integration กับ Max Lotto

### API Endpoints ที่ใช้
- `GET /lottery/results/latest` - ผลรางวัลล่าสุด
- `POST /users/register` - สมัครสมาชิก
- `GET /users/{id}/balance` - ยอดเงิน
- `POST /users/{id}/bets` - แทงหวย
- `GET /users/{id}/bets` - ประวัติการแทง

### Authentication
ใช้ LINE User ID เป็น identifier หลักในการเชื่อมต่อกับระบบ Max Lotto

## Security

- ✅ LINE Signature verification
- ✅ Rate limiting
- ✅ Input validation
- ✅ Error handling
- ✅ Environment variables

## Monitoring

### Logs
- Request/Response logging
- Error tracking
- User activity logs

### Health Check
```bash
curl http://localhost:3000/health
```

## Troubleshooting

### Common Issues

1. **Webhook verification failed**
   - ตรวจสอบ Channel Secret
   - ตรวจสอบ SSL certificate

2. **API connection failed**
   - ตรวจสอบ Max Lotto_API_URL
   - ตรวจสอบ network connectivity

3. **Messages not sending**
   - ตรวจสอบ Channel Access Token
   - ตรวจสอบ rate limits

### Debug Mode
```bash
NODE_ENV=development npm run dev
```

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes
4. Test thoroughly
5. Submit pull request

## License

MIT License
