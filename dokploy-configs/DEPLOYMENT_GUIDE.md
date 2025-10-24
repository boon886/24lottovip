# MGLotto Dokploy Deployment Guide

## วิธีการ Deploy โปรเจกต์ MGLotto ใน Dokploy

### ข้อกำหนดเบื้องต้น
- Dokploy ติดตั้งและทำงานอยู่
- Git repository ที่เข้าถึงได้
- Domain names ที่ต้องการใช้

### ลำดับการ Deploy (สำคัญมาก!)

#### 1. Deploy Database Services ก่อน
```bash
# ใช้ไฟล์: dokploy-configs/docker-compose.database.yml
```
**รายการ Services:**
- MongoDB (Port: 27017)
- Redis (Port: 6379)

**หมายเหตุ:** ต้อง deploy ตัวนี้ก่อนเสมอ เพราะ services อื่นต้องการเชื่อมต่อฐานข้อมูล

#### 2. Deploy Backend API
```bash
# ใช้ไฟล์: dokploy-configs/docker-compose.backend.yml
```
**URL:** `api.mglotto.com`
**Port:** 4001

#### 3. Deploy Frontend
```bash
# ใช้ไฟล์: dokploy-configs/docker-compose.frontend.yml
```
**URL:** `lotto.mglotto.com`
**Port:** 4002

#### 4. Deploy Home Service
```bash
# ใช้ไฟล์: dokploy-configs/docker-compose.home.yml
```
**URL:** `mglotto.com`, `www.mglotto.com`
**Port:** 4002

#### 5. Deploy Agent Service
```bash
# ใช้ไฟล์: dokploy-configs/docker-compose.agent.yml
```
**URL:** `ag.mglotto.com`
**Port:** 4000

#### 6. Deploy Admin Service
```bash
# ใช้ไฟล์: dokploy-configs/docker-compose.admin.yml
```
**URL:** `admin.mglotto.com`
**Port:** 4006

---

## ขั้นตอนการ Deploy ใน Dokploy UI

### สำหรับแต่ละ Service:

1. **สร้าง Project ใหม่**
   - เข้า Dokploy Dashboard
   - คลิก "Create Project"
   - เลือก "Compose"

2. **ตั้งค่า Git Repository**
   - ใส่ URL repository ของคุณ
   - เลือก branch (มักจะเป็น `main`)
   - ใส่ path ไปยังไฟล์ docker-compose ที่ต้องการ
   
   **ตอนอย่าง:**
   ```
   Database: /dokploy-configs/docker-compose.database.yml
   Backend: /dokploy-configs/docker-compose.backend.yml
   Frontend: /dokploy-configs/docker-compose.frontend.yml
   Home: /dokploy-configs/docker-compose.home.yml
   Agent: /dokploy-configs/docker-compose.agent.yml
   Admin: /dokploy-configs/docker-compose.admin.yml
   ```

3. **ตั้งค่า Environment Variables**
   - คัดลอกค่าจาก `dokploy-configs/.env.example`
   - แก้ไข URLs ให้ตรงกับ domain ของคุณ
   - **อย่าลืม:** เปลี่ยน passwords และ secrets ในการใช้งานจริง

4. **ตั้งค่า Domains**
   - เพิ่ม domain ตามที่กำหนดในแต่ละ service
   - เปิดใช้งาน SSL (Let's Encrypt)

5. **Deploy**
   - คลิก "Deploy"
   - รอให้ build เสร็จ
   - ตรวจสอบ logs

---

## สิ่งที่ต้องแก้ไขก่อน Deploy

### 1. เปลี่ยน Domains
แก้ไขใน environment variables:
```bash
# แทนที่ mglotto.com ด้วย domain ของคุณ
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NEXT_PUBLIC_LOBBY_URL=https://yourdomain.com
LOBBY_URL=https://lotto.yourdomain.com
```

### 2. เปลี่ยน Passwords (สำคัญ!)
```bash
# Database
MONGO_INITDB_ROOT_PASSWORD=your-new-strong-password
REDIS_PASSWORD=your-new-redis-password

# JWT & Sessions
LOBBY_JWT_SECRET=your-new-jwt-secret
JWT_SECRET=your-new-jwt-secret-2
SESSION_SECRET=your-new-session-secret
SESSION_SECRET_KEY=your-new-session-key
```

### 3. ตั้งค่า Payment API
```bash
# แก้ไขให้ตรงกับ API จริงของคุณ
PAYMENT_BASE_URL=https://your-payment-provider.com
PAYMENT_API_KEY=your-real-api-key
PAYMENT_SECRET_KEY=your-real-secret-key
```

---

## Network Configuration

### สำหรับ Database Service:
- สร้าง network ชื่อ `mglotto-network`
- เป็น driver bridge
- ไม่เป็น external

### สำหรับ Services อื่น:
- ใช้ network `mglotto-network` แบบ external
- เชื่อมต่อกับ database ผ่าน network นี้

---

## การตรวจสอบหหลัง Deploy

### 1. ตรวจสอบ Database
```bash
# ใน Dokploy terminal
docker exec -it <mongodb-container> mongo -u root -p
```

### 2. ตรวจสอบ Redis
```bash
# ใน Dokploy terminal
docker exec -it <redis-container> redis-cli -a your-password
```

### 3. ตรวจสอบ API
```bash
curl https://api.yourdomain.com/health
```

### 4. ตรวจสอบ Frontend
เปิดเว็บไซต์ที่ `https://lotto.yourdomain.com`

---

## Troubleshooting

### ปัญหาที่พบบ่อย:

1. **Database Connection Failed**
   - ตรวจสอบว่า database service ทำงานอยู่
   - ตรวจสอบ network configuration
   - ตรวจสอบ environment variables

2. **Traefik Route Conflicts**
   - ตรวจสอบว่าไม่มี routes ซ้ำกัน
   - ลอง restart Dokploy

3. **Build Failed**
   - ตรวจสอบ Dockerfile ในแต่ละ service
   - ตรวจสอบ context path

4. **SSL Certificate Issues**
   - ตรวจสอบว่า domain ชี้ไปยัง server ถูกต้อง
   - รอ Let's Encrypt สร้าง certificate (อาจใช้เวลา 2-3 นาที)

---

## การ Backup

### ข้อมูลที่ควร backup:
1. MongoDB volumes
2. Redis volumes (ถ้าต้องการ)
3. Environment variables
4. Domain configurations

### วิธี Backup MongoDB:
```bash
docker exec <mongodb-container> mongodump --uri="mongodb://root:password@localhost:27017/mglotto"
```

---

## การ Scale Up

หาก traffic เยอะ สามารถ scale services ต่าง ๆ ได้:

1. **Frontend**: สามารถรัน multiple instances ได้
2. **Backend**: สามารถรัน multiple instances ได้  
3. **Database**: ใช้ MongoDB Replica Set
4. **Redis**: ใช้ Redis Cluster

---

## หมายเหตุสำคัญ

1. **ลำดับการ deploy สำคัญมาก** - ต้อง deploy database ก่อนเสมอ
2. **เปลี่ยน passwords ทั้งหมด** ก่อนใช้งานจริง
3. **ตั้งค่า domain ให้ถูกต้อง** ในทุก environment variables
4. **ใช้ HTTPS** ในการใช้งานจริง
5. **สำรองข้อมูลเป็นประจำ**