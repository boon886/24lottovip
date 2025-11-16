# คู่มือการจัดการข้อมูลการสนทนา (Chat Storage Guide)

## 📋 สารบัญ
1. [ภาพรวม](#ภาพรวม)
2. [กลยุทธ์การจัดการข้อมูล](#กลยุทธ์การจัดการข้อมูล)
3. [การตั้งค่า TTL](#การตั้งค่า-ttl)
4. [การจัดการข้อมูลขนาดใหญ่](#การจัดการข้อมูลขนาดใหญ่)
5. [การ Query และ Indexing](#การ-query-และ-indexing)
6. [การสำรองข้อมูล](#การสำรองข้อมูล)
7. [การตรวจสอบและ Monitoring](#การตรวจสอบและ-monitoring)

---

## ภาพรวม

ระบบบันทึกการสนทนาถูกออกแบบมาเพื่อ:
- ✅ บันทึกข้อความที่ผู้ใช้ส่งและระบบตอบกลับ
- ✅ เก็บข้อมูล context สำหรับการวิเคราะห์
- ✅ จัดการข้อมูลขนาดใหญ่ด้วย TTL (Time To Live)
- ✅ รองรับการค้นหาและวิเคราะห์ข้อมูล

---

## กลยุทธ์การจัดการข้อมูล

### 1. **TTL (Time To Live) Index**
- **ค่าเริ่มต้น**: 90 วัน
- **การทำงาน**: MongoDB จะลบข้อมูลอัตโนมัติหลังจาก 90 วัน
- **ข้อดี**: ไม่ต้องเขียนโค้ดลบข้อมูลเอง, ประหยัดพื้นที่

```javascript
// เปลี่ยน TTL ใน ChatMessage.js
chatMessageSchema.index({ createdAt: 1 }, { 
    expireAfterSeconds: 30 * 24 * 60 * 60, // 30 วัน
    name: 'ttl_index'
});
```

### 2. **การบันทึกแบบ Async**
- ใช้ `saveChatMessageAsync()` เพื่อไม่บล็อกการทำงานหลัก
- การบันทึกไม่สำเร็จจะไม่ทำให้การตอบกลับผู้ใช้ล้มเหลว

### 3. **การเก็บข้อมูลที่จำเป็นเท่านั้น**
- เก็บเฉพาะข้อมูลที่สำคัญ
- ไม่เก็บข้อมูลที่ซ้ำซ้อน
- ใช้ compression สำหรับข้อมูลขนาดใหญ่ (ถ้าจำเป็น)

---

## การตั้งค่า TTL

### ตัวเลือกการตั้งค่า TTL

#### ตัวเลือกที่ 1: TTL สั้น (30 วัน)
```javascript
// เหมาะสำหรับ: ระบบที่มีผู้ใช้จำนวนมาก
expireAfterSeconds: 30 * 24 * 60 * 60 // 30 วัน
```
**ข้อดี**: ประหยัดพื้นที่, ข้อมูลใหม่
**ข้อเสีย**: ไม่สามารถดูประวัติย้อนหลังได้นาน

#### ตัวเลือกที่ 2: TTL ปานกลาง (90 วัน) - **แนะนำ**
```javascript
// เหมาะสำหรับ: ระบบทั่วไป
expireAfterSeconds: 90 * 24 * 60 * 60 // 90 วัน
```
**ข้อดี**: สมดุลระหว่างพื้นที่และข้อมูล
**ข้อเสีย**: ใช้พื้นที่ปานกลาง

#### ตัวเลือกที่ 3: TTL ยาว (180 วัน)
```javascript
// เหมาะสำหรับ: ระบบที่ต้องการเก็บข้อมูลนาน
expireAfterSeconds: 180 * 24 * 60 * 60 // 180 วัน
```
**ข้อดี**: เก็บข้อมูลได้นาน
**ข้อเสีย**: ใช้พื้นที่มาก

#### ตัวเลือกที่ 4: ไม่ใช้ TTL (เก็บถาวร)
```javascript
// ลบ TTL index ออก
// chatMessageSchema.index({ createdAt: 1 }, { expireAfterSeconds: ... });
```
**ข้อดี**: เก็บข้อมูลได้ถาวร
**ข้อเสีย**: ต้องจัดการลบข้อมูลเอง

---

## การจัดการข้อมูลขนาดใหญ่

### 1. **การ Archive ข้อมูล**

สร้าง script สำหรับย้ายข้อมูลเก่าไปเก็บใน collection อื่น:

```javascript
// scripts/archive-chat-messages.js
const mongoose = require('mongoose');
const ChatMessage = require('../models/ChatMessage');

async function archiveOldMessages(daysOld = 90) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    // ย้ายข้อมูลไปยัง collection ใหม่
    const archivedCollection = mongoose.connection.db.collection('chat_messages_archived');
    
    const messages = await ChatMessage.find({
        createdAt: { $lt: cutoffDate }
    }).lean();

    if (messages.length > 0) {
        await archivedCollection.insertMany(messages);
        await ChatMessage.deleteMany({ createdAt: { $lt: cutoffDate } });
        console.log(`✅ Archived ${messages.length} messages`);
    }
}
```

### 2. **การบีบอัดข้อมูล (Compression)**

สำหรับข้อมูลขนาดใหญ่ สามารถใช้ compression:

```javascript
// ใช้ zlib สำหรับบีบอัด botReply
const zlib = require('zlib');

// บีบอัดก่อนบันทึก
const compressed = zlib.gzipSync(JSON.stringify(botReply));
// เก็บ compressed data

// ขยายเมื่ออ่าน
const decompressed = zlib.gunzipSync(compressed);
const botReply = JSON.parse(decompressed);
```

### 3. **การแยก Collection ตามช่วงเวลา**

สร้าง collection แยกตามเดือน:

```javascript
// chat_messages_2025_01, chat_messages_2025_02, etc.
function getCollectionName(date = new Date()) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    return `chat_messages_${year}_${month}`;
}
```

---

## การ Query และ Indexing

### Indexes ที่มีอยู่

1. **lineUserId + messageTimestamp** - สำหรับค้นหาประวัติผู้ใช้
2. **userId + messageTimestamp** - สำหรับค้นหาตาม userId
3. **messageType + messageTimestamp** - สำหรับกรองตามประเภท
4. **context.action + messageTimestamp** - สำหรับค้นหาตาม action
5. **processed + messageTimestamp** - สำหรับค้นหาข้อความที่ยังไม่ประมวลผล
6. **TTL Index** - สำหรับลบข้อมูลอัตโนมัติ

### ตัวอย่างการ Query

```javascript
const { getChatHistory, countChatMessages } = require('./services/chatService');

// ดึงประวัติ 50 ข้อความล่าสุด
const messages = await getChatHistory('U1234567890', {
    limit: 50
});

// ดึงข้อความในช่วงเวลา
const messages = await getChatHistory('U1234567890', {
    startDate: new Date('2025-01-01'),
    endDate: new Date('2025-01-31'),
    limit: 100
});

// นับจำนวนข้อความ
const count = await countChatMessages('U1234567890', {
    startDate: new Date('2025-01-01'),
    endDate: new Date('2025-01-31')
});
```

---

## การสำรองข้อมูล

### 1. **MongoDB Backup**

```bash
# สำรองข้อมูล
mongodump --db=max_lotto --collection=chat_messages --out=/backup/

# Restore ข้อมูล
mongorestore --db=max_lotto --collection=chat_messages /backup/max_lotto/chat_messages.bson
```

### 2. **Export เป็น JSON**

```javascript
// scripts/export-chat-messages.js
const ChatMessage = require('../models/ChatMessage');
const fs = require('fs');

async function exportChatMessages(startDate, endDate) {
    const messages = await ChatMessage.find({
        messageTimestamp: {
            $gte: new Date(startDate),
            $lte: new Date(endDate)
        }
    }).lean();

    fs.writeFileSync('chat_messages_export.json', JSON.stringify(messages, null, 2));
    console.log(`✅ Exported ${messages.length} messages`);
}
```

---

## การตรวจสอบและ Monitoring

### 1. **ตรวจสอบขนาด Collection**

```javascript
// scripts/check-chat-storage.js
const mongoose = require('mongoose');
const config = require('../config');

async function checkStorageSize() {
    const db = mongoose.connection.useDb(config.database.name);
    const stats = await db.db.command({ collStats: 'chat_messages' });
    
    console.log('📊 Chat Messages Collection Stats:');
    console.log(`  - Count: ${stats.count.toLocaleString()}`);
    console.log(`  - Size: ${(stats.size / 1024 / 1024).toFixed(2)} MB`);
    console.log(`  - Storage Size: ${(stats.storageSize / 1024 / 1024).toFixed(2)} MB`);
    console.log(`  - Index Size: ${(stats.totalIndexSize / 1024 / 1024).toFixed(2)} MB`);
}

checkStorageSize();
```

### 2. **ตรวจสอบ TTL Index**

```javascript
// ตรวจสอบว่า TTL index ทำงานหรือไม่
const db = mongoose.connection.useDb(config.database.name);
const indexes = await db.collection('chat_messages').indexes();
console.log('TTL Indexes:', indexes.filter(idx => idx.expireAfterSeconds));
```

### 3. **Monitoring การบันทึก**

```javascript
// เพิ่ม logging ใน chatService.js
if (process.env.NODE_ENV === 'production') {
    // Log เฉพาะ error หรือ metrics
    console.log('📝 Chat message saved:', {
        lineUserId: savedMessage.lineUserId,
        messageType: savedMessage.messageType
    });
}
```

---

## คำแนะนำเพิ่มเติม

### 1. **การปรับ TTL ตามความต้องการ**

- **ผู้ใช้จำนวนมาก**: ใช้ TTL สั้น (30 วัน)
- **ต้องการวิเคราะห์ข้อมูล**: ใช้ TTL ยาว (180 วัน)
- **สมดุล**: ใช้ TTL ปานกลาง (90 วัน) - **แนะนำ**

### 2. **การจัดการเมื่อข้อมูลเต็ม**

1. ลด TTL
2. Archive ข้อมูลเก่า
3. ลบข้อมูลที่ไม่จำเป็น (เช่น botReply ถ้าไม่ต้องการ)
4. ใช้ compression

### 3. **การเพิ่มประสิทธิภาพ**

- ใช้ `lean()` เมื่อ query ข้อมูลที่ไม่ต้องการ Mongoose document
- ใช้ `select()` เพื่อเลือกเฉพาะ field ที่ต้องการ
- ใช้ pagination สำหรับ query ข้อมูลจำนวนมาก

### 4. **การทดสอบ**

```javascript
// ทดสอบการบันทึก
const { saveChatMessage } = require('./services/chatService');

const testMessage = await saveChatMessage({
    lineUserId: 'U1234567890',
    messageType: 'text',
    userMessage: 'ทดสอบ',
    messageTimestamp: new Date()
});

console.log('Test message saved:', testMessage);
```

---

## สรุป

ระบบบันทึกการสนทนาถูกออกแบบมาเพื่อ:
- ✅ จัดการข้อมูลขนาดใหญ่ด้วย TTL
- ✅ ไม่บล็อกการทำงานหลัก (async)
- ✅ รองรับการค้นหาและวิเคราะห์
- ✅ ประหยัดพื้นที่ด้วยการลบอัตโนมัติ

**แนะนำ**: เริ่มต้นด้วย TTL 90 วัน และปรับตามความต้องการ

