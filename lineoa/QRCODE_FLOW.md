# 📱 ขั้นตอนการสร้าง QR Code สำหรับการฝากเงิน

## 🎯 สรุปภาพรวม

เมื่อผู้ใช้กดปุ่ม "ฝาก 300" ใน LINE OA ระบบจะสร้าง QR Code สำหรับการโอนเงินตามมาตรฐาน EMV QR Code (Thai QR Payment Standard) และส่งกลับให้ผู้ใช้

---

## 📋 Flow Diagram

```
ผู้ใช้กด "ฝาก 300"
    ↓
LINE Platform ส่ง Postback Event
    ↓
Webhook Route (/webhook)
    ↓
Event Handler (handlePostbackEvent)
    ↓
ตรวจสอบ postback data: "deposit_amount_300"
    ↓
Ensure/Create User (API: /users/ensure)
    ↓
ดึงข้อมูลบัญชีธนาคาร (getPrimaryBankAccount)
    ↓
สร้าง URL สำหรับ QR Code API
    ↓
QR Code Route (/api/qrcode/promptpay)
    ↓
generatePromptPayQRCodeBuffer()
    ↓
สร้าง QR Code String (EMV QR Format)
    ↓
สร้าง QR Code Image (Buffer)
    ↓
ส่งกลับเป็น PNG Image
    ↓
สร้าง Flex Message พร้อม QR Code
    ↓
ส่งกลับให้ผู้ใช้ผ่าน LINE API
```

---

## 🔍 ขั้นตอนละเอียด

### 1️⃣ **ผู้ใช้กดปุ่ม "ฝาก 300"**

**ตำแหน่งในโค้ด:**
- `lineoa/handlers/eventHandler.js` (บรรทัด 745-910)
- เมื่อผู้ใช้กดปุ่ม "ฝากเงิน" จะแสดง Flex Message ที่มีปุ่มเลือกจำนวนเงิน
- ปุ่ม "ฝาก 300" มี `data: 'deposit_amount_300'`

**ข้อมูลที่ส่ง:**
```javascript
{
  type: 'postback',
  data: 'deposit_amount_300',
  displayText: 'ฝาก 300'
}
```

---

### 2️⃣ **LINE Platform ส่ง Postback Event ไปยัง Webhook**

**ตำแหน่งในโค้ด:**
- `lineoa/routes/webhook.js` (บรรทัด 34-42)
- `lineoa/server.js` (บรรทัด 18, 28)

**การทำงาน:**
- LINE Platform ส่ง HTTP POST request ไปยัง `/webhook`
- ใช้ LINE SDK middleware เพื่อตรวจสอบ signature
- แปลง request body เป็น events array

---

### 3️⃣ **Event Handler รับ Postback Event**

**ตำแหน่งในโค้ด:**
- `lineoa/handlers/eventHandler.js` (บรรทัด 66-346)

**การทำงาน:**
```javascript
async function handlePostbackEvent(event) {
    const data = event.postback.data; // "deposit_amount_300"
    
    // ตรวจสอบว่าเป็น deposit_amount_* หรือไม่
    if (data.startsWith('deposit_amount_')) {
        const amount = data.replace('deposit_amount_', ''); // "300"
        const amountNum = parseInt(amount); // 300
        // ... ต่อไป
    }
}
```

---

### 4️⃣ **Ensure/Create User**

**ตำแหน่งในโค้ด:**
- `lineoa/handlers/eventHandler.js` (บรรทัด 214-229)

**การทำงาน:**
```javascript
// เรียก API เพื่อสร้างหรือดึงข้อมูล user
const ensureRes = await axios.post(`${config.api.baseUrl}/users/ensure`, {
    username: lineUserId,      // LINE User ID
    name: lineUserId,
    parentId: config.parent.id // Parent ID จาก config
});

const userId = ensureRes?.data?.user?.id || ensureRes?.data?.user?._id;
```

**ข้อมูลที่อ้างอิง:**
- `config.api.baseUrl` - จาก `lineoa/config.js` (บรรทัด 20-23)
  - Environment variable: `API_BASE_URL`
  - Default: `http://backend:4001/api`
- `config.parent.id` - จาก `lineoa/config.js` (บรรทัด 25-27)
  - Environment variable: `PARENT_ID`

**API Endpoint:**
- `POST /api/users/ensure`
- สร้าง user ถ้ายังไม่มี หรือ return user ที่มีอยู่แล้ว

---

### 5️⃣ **ดึงข้อมูลบัญชีธนาคารหลัก**

**ตำแหน่งในโค้ด:**
- `lineoa/handlers/eventHandler.js` (บรรทัด 232)
- `lineoa/services/paymentService.js` (บรรทัด 108-136)

**การทำงาน:**
```javascript
const bankAccount = await getPrimaryBankAccount(userId);
```

**ฟังก์ชัน `getPrimaryBankAccount()`:**
1. เรียก `getAvailableBankAccounts(userId)` เพื่อดึงรายการบัญชีธนาคาร
2. ค้นหา user จาก MongoDB
3. ดึงข้อมูล `parent` user
4. ดึง `bankAccounts` array จาก parent user
5. กรองเฉพาะบัญชีที่ active และมี `accountNumber`
6. หาบัญชีที่ marked เป็น `isPrimary: true` หรือใช้บัญชีแรก

**ข้อมูลที่ได้:**
```javascript
{
    accountNumber: "1234567890",  // เลขบัญชีหรือเบอร์โทร PromptPay
    bankCode: "00100000",          // รหัสธนาคาร 8 หลัก (ถ้ามี)
    bankName: "ธนาคารกรุงเทพ",
    accountName: "ชื่อบัญชี",
    isPrimary: true
}
```

**ฐานข้อมูลที่อ้างอิง:**
- MongoDB Collection: `users`
- Database name: จาก `config.database.name`
- Field: `users.bankAccounts[]`

---

### 6️⃣ **สร้าง URL สำหรับ QR Code API**

**ตำแหน่งในโค้ด:**
- `lineoa/handlers/eventHandler.js` (บรรทัด 281-293)

**การทำงาน:**
```javascript
const baseUrl = process.env.BASE_URL || 'https://lineoa.ultra7.uk';
let qrCodeUrl = `${baseUrl}/api/qrcode/promptpay?phoneNumber=${encodeURIComponent(accountNumber)}&amount=${amountNum}`;

// ถ้ามี bankCode ให้เพิ่มใน URL
if (bankCode) {
    qrCodeUrl += `&bankCode=${encodeURIComponent(bankCode)}&accountType=bank`;
} else {
    qrCodeUrl += `&accountType=promptpay`;
}
```

**ตัวอย่าง URL:**
- PromptPay: `https://lineoa.ultra7.uk/api/qrcode/promptpay?phoneNumber=0812345678&amount=300&accountType=promptpay`
- Bank Account: `https://lineoa.ultra7.uk/api/qrcode/promptpay?phoneNumber=1234567890&amount=300&bankCode=00100000&accountType=bank`

**ข้อมูลที่อ้างอิง:**
- `BASE_URL` - Environment variable สำหรับ base URL ของ LINE OA server

---

### 7️⃣ **QR Code Route รับ Request**

**ตำแหน่งในโค้ด:**
- `lineoa/routes/qrcode.js` (บรรทัด 12-47)
- `lineoa/server.js` (บรรทัด 24, 30) - Register route

**การทำงาน:**
```javascript
router.get('/promptpay', async (req, res) => {
    const { phoneNumber, amount, bankCode, accountType } = req.query;
    
    const amountNum = amount ? parseFloat(amount) : null;
    const bankCodeValue = bankCode || null;
    const accountTypeValue = accountType || 'auto';
    
    // สร้าง QR Code Buffer
    const qrCodeBuffer = await generatePromptPayQRCodeBuffer(
        phoneNumber, 
        amountNum, 
        {
            width: 400,
            bankCode: bankCodeValue,
            accountType: accountTypeValue
        }
    );
    
    // ส่งกลับเป็น PNG image
    res.set('Content-Type', 'image/png');
    res.set('Cache-Control', 'public, max-age=3600');
    res.send(qrCodeBuffer);
});
```

**Query Parameters:**
- `phoneNumber` - เลขบัญชี/เบอร์โทร/เลขบัตรประชาชน
- `amount` - จำนวนเงิน (optional)
- `bankCode` - รหัสธนาคาร 8 หลัก (optional)
- `accountType` - `'auto'`, `'promptpay'`, หรือ `'bank'` (default: `'auto'`)

---

### 8️⃣ **สร้าง QR Code String (EMV QR Format)**

**ตำแหน่งในโค้ด:**
- `lineoa/utils/promptpay.js` (บรรทัด 155-187)

**ฟังก์ชัน `generatePromptPayQRCodeBuffer()`:**

#### 8.1 ตรวจสอบประเภทบัญชี
```javascript
const accountType = options.accountType || 'auto';
const bankCode = options.bankCode || null;

if (bankCode && (accountType === 'bank' || (accountType === 'auto' && bankCode.trim() !== ''))) {
    // ใช้รูปแบบบัญชีธนาคาร
    qrString = generateBankAccountQRString(phoneNumber, bankCode, amount);
} else {
    // ใช้รูปแบบ PromptPay
    qrString = generatePromptPayString(phoneNumber, amount, bankCode);
}
```

#### 8.2 สร้าง PromptPay QR String
**ตำแหน่ง:** `lineoa/utils/promptpay.js` (บรรทัด 85-111)

**Library ที่ใช้:** `promptparse/generate` - `anyId()`

```javascript
function generatePromptPayString(phoneNumber, amount = null, bankCode = null) {
    const cleanPhone = phoneNumber.replace(/[-\s]/g, '');
    
    // ตรวจสอบความยาว
    if (cleanPhone.length !== 10 && cleanPhone.length !== 13) {
        throw new Error('เบอร์โทรศัพท์ต้องมี 10 หลัก หรือเลขบัตรประชาชนต้องมี 13 หลัก');
    }
    
    const isPhone = cleanPhone.length === 10;
    const type = isPhone ? 'MSISDN' : 'NATID';
    
    // ใช้ promptparse library
    return anyId({
        type: type,        // 'MSISDN' หรือ 'NATID'
        target: cleanPhone, // เบอร์โทรหรือเลขบัตรประชาชน
        amount: amount && amount > 0 ? amount : undefined
    });
}
```

**ผลลัพธ์:** EMV QR Code String ตามมาตรฐาน Thai QR Payment
- ตัวอย่าง: `00020101021129370016A0000006770101110314006608123456785303764540512.005802TH6304XXXX`

#### 8.3 สร้าง Bank Account QR String
**ตำแหน่ง:** `lineoa/utils/promptpay.js` (บรรทัด 14-75)

**Library ที่ใช้:** `promptparse` - `encode()`, `tag()`, `withCrcTag()`

```javascript
function generateBankAccountQRString(accountNumber, bankCode, amount = null) {
    // สร้าง Merchant Account Information (Tag 29)
    const guid = 'A000000677010111'; // Thai QR Standard GUID
    const guidTag = tag('00', guid);
    const bankCodeTag = tag('01', bankCode.padStart(8, '0'));
    const accountTag = tag('02', accountNumber);
    
    const merchantAccountInfo = encode([guidTag, bankCodeTag, accountTag]);
    const merchantAccountInfoTag = tag('29', merchantAccountInfo);
    
    // สร้าง payload ตามมาตรฐาน EMV QR Code
    const tags = [
        tag('00', '01'),                    // Payload Format Indicator
        tag('01', amount > 0 ? '11' : '12'), // Point of Initiation (11=Dynamic, 12=Static)
        merchantAccountInfoTag,              // Merchant Account Information
        tag('53', '764'),                   // Transaction Currency (THB)
        ...(amount > 0 ? [tag('54', amount.toFixed(2))] : []), // Transaction Amount
        tag('58', 'TH')                     // Country Code
    ];
    
    const payload = encode(tags);
    return withCrcTag(payload, '63'); // เพิ่ม CRC checksum
}
```

**ผลลัพธ์:** EMV QR Code String สำหรับบัญชีธนาคาร

---

### 9️⃣ **สร้าง QR Code Image (Buffer)**

**ตำแหน่งในโค้ด:**
- `lineoa/utils/promptpay.js` (บรรทัด 173-182)

**Library ที่ใช้:** `qrcode` (npm package)

```javascript
const qrOptions = {
    errorCorrectionLevel: 'M', // Error Correction Level M (15% recovery)
    type: 'image/png',
    margin: 2,
    width: options.width || 300
};

const buffer = await QRCode.toBuffer(qrString, qrOptions);
return buffer;
```

**การทำงาน:**
- ใช้ `qrcode` library เพื่อแปลง EMV QR String เป็น QR Code image
- สร้างเป็น PNG Buffer
- Error Correction Level M = 15% recovery capability

---

### 🔟 **ส่ง QR Code Image กลับ**

**ตำแหน่งในโค้ด:**
- `lineoa/routes/qrcode.js` (บรรทัด 36-39)

**การทำงาน:**
```javascript
res.set('Content-Type', 'image/png');
res.set('Cache-Control', 'public, max-age=3600'); // Cache 1 ชั่วโมง
res.send(qrCodeBuffer);
```

**Response:**
- Content-Type: `image/png`
- Body: PNG image buffer
- Cache: 1 ชั่วโมง

---

### 1️⃣1️⃣ **สร้าง Flex Message พร้อม QR Code**

**ตำแหน่งในโค้ด:**
- `lineoa/handlers/eventHandler.js` (บรรทัด 295-329)

**การทำงาน:**
```javascript
const replyMessage = {
    type: 'flex',
    altText: `QR Code ฝากเงิน ${amountNum} บาท`,
    contents: {
        type: 'bubble',
        hero: {
            type: 'image',
            url: qrCodeUrl,  // URL ของ QR Code API
            size: 'full',
            aspectRatio: '1:1',
            aspectMode: 'fit',
            action: {
                type: 'uri',
                uri: qrCodeUrl
            }
        },
        body: {
            type: 'box',
            layout: 'vertical',
            spacing: 'sm',
            contents: [
                {
                    type: 'text',
                    text: 'แสกนคิวอาร์โค้ดนี้ เพื่อดำเนินการฝากเงิน',
                    size: 'sm',
                    color: '#666666',
                    align: 'center',
                    wrap: true
                }
            ],
            paddingAll: 'md'
        }
    }
};
```

**Flex Message Structure:**
- **Hero Section**: แสดง QR Code image (1:1 aspect ratio)
- **Body Section**: ข้อความแนะนำ
- **Action**: เมื่อกดที่ QR Code จะเปิด URL

---

### 1️⃣2️⃣ **ส่ง Flex Message กลับให้ผู้ใช้**

**ตำแหน่งในโค้ด:**
- `lineoa/handlers/eventHandler.js` (บรรทัด 331-336)

**การทำงาน:**
```javascript
return client.replyMessage(event.replyToken, replyMessage);
```

**LINE API:**
- Endpoint: `POST https://api.line.me/v2/bot/message/reply`
- Method: `replyMessage(replyToken, message)`
- ใช้ `@line/bot-sdk` client

---

## 📚 ข้อมูลที่อ้างอิง

### 1. **Configuration Files**
- `lineoa/config.js` - เก็บ configuration ทั้งหมด
  - `config.api.baseUrl` - Backend API URL
  - `config.parent.id` - Parent User ID
  - `config.database.name` - Database name

### 2. **Environment Variables**
- `API_BASE_URL` - Backend API base URL
- `PARENT_ID` - Parent User ID
- `BASE_URL` - LINE OA server base URL
- `DATABASE_URL` - MongoDB connection string
- `DATABASE_NAME` - MongoDB database name

### 3. **Database Collections**
- `users` - เก็บข้อมูล user และ bankAccounts
  - Field: `users.bankAccounts[]` - รายการบัญชีธนาคาร
  - Field: `users.parent` - Parent user ID

### 4. **External APIs**
- Backend API: `/api/users/ensure` - สร้างหรือดึงข้อมูล user
- QR Code API: `/api/qrcode/promptpay` - สร้าง QR Code image

### 5. **Libraries**
- `promptparse` - สร้าง EMV QR Code string
  - `anyId()` - สร้าง PromptPay QR (เบอร์โทร/เลขบัตรประชาชน)
  - `encode()`, `tag()`, `withCrcTag()` - สร้าง Bank Account QR
- `qrcode` - แปลง QR string เป็น image
- `@line/bot-sdk` - LINE Bot SDK

---

## 🔄 Error Handling

### 1. **ไม่พบข้อมูลผู้ใช้**
```javascript
if (!userId) {
    return client.replyMessage(event.replyToken, {
        type: 'text',
        text: '❌ ไม่พบข้อมูลผู้ใช้ กรุณาลองใหม่อีกครั้ง'
    });
}
```

### 2. **ไม่พบบัญชีธนาคาร**
```javascript
if (!bankAccount) {
    return client.replyMessage(event.replyToken, {
        type: 'flex',
        altText: 'ไม่พบบัญชีธนาคาร',
        contents: { /* Flex Message */ }
    });
}
```

### 3. **เกิดข้อผิดพลาด**
```javascript
catch (error) {
    console.error('❌ Error processing deposit:', error);
    return client.replyMessage(event.replyToken, {
        type: 'text',
        text: '❌ เกิดข้อผิดพลาดในการสร้าง QR Code\n\nกรุณาลองใหม่อีกครั้ง'
    });
}
```

---

## 📝 หมายเหตุ

1. **QR Code Cache**: QR Code image ถูก cache ไว้ 1 ชั่วโมง
2. **Dynamic vs Static QR**:
   - มีจำนวนเงิน = Dynamic QR (Point of Initiation = "11")
   - ไม่มีจำนวนเงิน = Static QR (Point of Initiation = "12")
3. **PromptPay vs Bank Account**:
   - ถ้ามี `bankCode` = ใช้รูปแบบบัญชีธนาคาร
   - ถ้าไม่มี `bankCode` = ใช้รูปแบบ PromptPay
4. **Error Correction Level**: ใช้ Level M (15% recovery) เพื่อให้ QR Code อ่านง่ายแม้มีรอยเปื้อน

---

## 🎯 สรุป

การสร้าง QR Code เริ่มจาก:
1. ผู้ใช้กดปุ่ม → Postback Event
2. ดึงข้อมูล user และบัญชีธนาคาร
3. สร้าง URL สำหรับ QR Code API
4. QR Code API สร้าง EMV QR string ด้วย `promptparse`
5. แปลง QR string เป็น image ด้วย `qrcode`
6. ส่งกลับเป็น PNG image
7. สร้าง Flex Message พร้อม QR Code
8. ส่งกลับให้ผู้ใช้ผ่าน LINE API

ทั้งหมดนี้ใช้เวลาเพียงไม่กี่วินาทีและทำงานอัตโนมัติ! 🚀

