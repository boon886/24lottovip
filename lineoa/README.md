# Ultra7 LINE Official Account

โปรเจกต์ Node.js สำหรับติดต่อกับ LINE Official Account ผ่าน Message API

## ฟีเจอร์

- รับและส่งข้อความผ่าน LINE Messaging API
- จัดการคำสั่งสำหรับบริการต่างๆ:
  - แทงหวย
  - ตรวจสอบบิลหวย
  - ฝากเงิน
  - คาสิโน
  - แทงบอล
  - ถอนเงิน

## การติดตั้ง

1. Clone repository และติดตั้ง dependencies:
```bash
cd c:\MyProject_2025\ultra7_lineoa
npm install
```

2. กำหนดค่า environment variables ในไฟล์ `.env`:
```
CHANNEL_ACCESS_TOKEN=your_channel_access_token
CHANNEL_SECRET=your_channel_secret
CHANNEL_ID=your_channel_id
PORT=3000
```

## การใช้งาน

### เริ่มต้น Server
```bash
npm start
# หรือสำหรับ development
npm run dev
```

### ทดสอบ Webhook
1. เริ่ม server: `npm start`
2. เปิด browser ไป `http://localhost:3000`
3. ตรวจสอบ health check: `http://localhost:3000/health`

### Webhook URL
```
http://localhost:3000/webhook
```

## การตั้งค่า LINE Official Account

1. ไปที่ [LINE Developers Console](https://developers.line.biz/)
2. เลือก Channel ของคุณ
3. ไปที่ Messaging API settings
4. ตั้งค่า Webhook URL: `https://yourdomain.com/webhook`
5. เปิดการใช้งาน Webhook

## คำสั่งที่รองรับ

| คำสั่ง | คำอธิบาย |
|--------|----------|
| แทงหวย | บริการแทงหวยทุกประเภท |
| ตรวจสอบบิลหวย | ตรวจสอบผลรางวัลหวย |
| ฝากเงิน | ฝากเงินเข้าระบบ |
| คาสิโน | เกมคาสิโนออนไลน์ |
| แทงบอล | แทงบอลออนไลน์ |
| ถอนเงิน | ถอนเงินจากระบบ |

## โครงสร้างโปรเจกต์

```
ultra7_lineoa/
├── server.js          # Main server file
├── config.js          # Configuration management
├── package.json       # Dependencies and scripts
├── .env              # Environment variables
└── README.md         # Documentation
```

## การพัฒนา

### เพิ่มคำสั่งใหม่
แก้ไขฟังก์ชัน `handleEvent` ในไฟล์ `server.js`:

```javascript
case 'คำสั่งใหม่':
  replyMessage = {
    type: 'text',
    text: 'ข้อความตอบกลับ'
  };
  break;
```

### ทดสอบ Webhook ด้วย ngrok
```bash
# ติดตั้ง ngrok
npm install -g ngrok

# เริ่ม tunnel
ngrok http 3000
```

## Dependencies

- `express`: Web framework
- `@line/bot-sdk`: LINE Bot SDK
- `dotenv`: Environment variables management
- `body-parser`: Parse request body

## License

MIT

[![An old rock in the desert](/public/images/messageImage_1761656545593.jpg")]