# 🚀 MGLotto Dokploy Deployment Guide (Updated)

## 📋 **สำหรับ Dokploy กับ External MongoDB**

### 🎯 **ตัวเลือกการตั้งค่า Redis:**

## **Option 1: ใช้ Redis ใน Dokploy (แนะนำ)**

### 1️⃣ **Deploy Database Service (Redis Only)**
```yaml
# ใช้ไฟล์: dokploy-configs/docker-compose.database-fixed.yml
```
- ✅ Redis 7.2 พร้อม persistence
- ✅ Memory optimization
- ✅ Health checks
- ❌ MongoDB (ใช้ external แล้ว)

### 2️⃣ **Deploy Home Service**
```yaml
# ใช้ไฟล์: dokploy-configs/docker-compose.home-fixed.yml
```
- ✅ เชื่อมต่อ external MongoDB: `84.247.146.120:27017`
- ✅ เชื่อมต่อ Redis ใน Dokploy network
- ✅ Traefik labels พร้อม SSL
- ✅ Health checks

---

## **Option 2: ใช้ External Redis**

หากคุณต้องการใช้ Redis external เช่นเดียวกับ MongoDB:

### แก้ไข Environment Variables:
```env
# แทนที่ในไฟล์ docker-compose.home-fixed.yml
REDIS_URL=redis://:password@your-redis-server:6379/0
```

### ลบ Redis service และ depends_on:
```yaml
# ลบส่วนนี้ออก
depends_on:
  - redis

# และลบ redis service ทั้งหมด
```

---

## 🔧 **ขั้นตอนการ Deploy ใน Dokploy**

### **Step 1: เตรียม Network**
1. เข้า Dokploy Dashboard
2. ไป **Networks** → **Create Network**
3. ชื่อ: `ultra7-network`
4. Driver: `bridge`

### **Step 2: Deploy Database (Redis)**
1. **Create Project** → **Compose**
2. **Git Repository:**
   - URL: `your-repo-url`
   - Branch: `main`
   - Compose Path: `/dokploy-configs/docker-compose.database-fixed.yml`
3. **Deploy**

### **Step 3: Deploy Home Service**
1. **Create Project** → **Compose**
2. **Git Repository:**
   - URL: `your-repo-url`  
   - Branch: `main`
   - Compose Path: `/dokploy-configs/docker-compose.home-fixed.yml`
3. **Environment Variables:**
   ```env
   DATABASE_URL=mongodb://myAdminUser:cg9jwxzrco7ibf90@84.247.146.120:27017/max_lotto?authSource=admin
   DATABASE_DBNAME=max_lotto
   REDIS_URL=redis://:PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd@redis:6379/0
   SESSION_SECRET_KEY=your-secret-key
   LOBBY_JWT_SECRET=your-jwt-secret
   LOBBY_URL=https://ultra7.uk
   ```
4. **Domains:**
   - `ultra7.uk`
   - `www.ultra7.uk`
5. **Deploy**

---

## 🌐 **การตั้งค่า Traefik/Domain**

### **Automatic SSL:**
```yaml
labels:
  - "traefik.enable=true"
  - "traefik.http.routers.home.rule=Host(`ultra7.uk`) || Host(`www.ultra7.uk`)"
  - "traefik.http.services.home.loadbalancer.server.port=3000"
  - "traefik.http.routers.home.entrypoints=websecure"
  - "traefik.http.routers.home.tls.certresolver=letsencrypt"
```

### **Manual Domain Setup:**
1. ไป **Domains** ใน Dokploy
2. เพิ่ม: `ultra7.uk`, `www.ultra7.uk`
3. เปิดใช้งาน **SSL (Let's Encrypt)**

---

## 🔍 **การตรวจสอบหลัง Deploy**

### **1. ตรวจสอบ Services:**
```bash
# ใน Dokploy Terminal
docker ps | grep ultra7
```

### **2. ตรวจสอบ Redis:**
```bash
docker exec -it ultra7-database-redis-1 redis-cli -a PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd ping
```

### **3. ตรวจสอบ Network:**
```bash
docker network inspect ultra7-network
```

### **4. ตรวจสอบ Logs:**
```bash
docker logs -f ultra7-home-home-1
```

### **5. ทดสอบ Website:**
- เข้า: `https://ultra7.uk`
- ตรวจสอบ SSL certificate
- ทดสอบ basic functions

---

## 🚨 **Troubleshooting**

### **ปัญหา: Redis Connection Failed**
```bash
# ตรวจสอบว่า Redis ทำงานอยู่
docker exec ultra7-database-redis-1 redis-cli -a PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd ping

# ตรวจสอบ network connectivity
docker exec ultra7-home-home-1 ping redis
```

### **ปัญหา: MongoDB Connection Failed**  
```bash
# ทดสอบการเชื่อมต่อจาก container
docker exec ultra7-home-home-1 nslookup 84.247.146.120

# ตรวจสอบ environment variables
docker exec ultra7-home-home-1 printenv | grep DATABASE
```

### **ปัญหา: Domain ไม่ทำงาน**
1. ตรวจสอบ DNS records ชี้ไป server ถูกต้อง
2. รอ SSL certificate (2-3 นาที)
3. ตรวจสอบ Traefik labels
4. Restart project ใน Dokploy

### **ปัญหา: Build Failed**
```bash
# ใช้ Dockerfile.dokploy แทน
# ในการตั้งค่า Dokploy ให้เปลี่ยน dockerfile path:
dockerfile: Dockerfile.dokploy
```

---

## 📊 **Performance Optimization**

### **Redis Settings:**
```yaml
command: redis-server --requirepass password --appendonly yes --maxmemory 256mb --maxmemory-policy allkeys-lru
```

### **Node.js Settings:**
```yaml
environment:
  - NODE_ENV=production
  - NODE_OPTIONS=--max-old-space-size=512
```

### **Health Checks:**
```yaml
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost:3000/health"]
  interval: 30s
  timeout: 10s
  retries: 3
```

---

## 🔐 **Security Best Practices**

### **1. เปลี่ยน Passwords:**
```env
REDIS_PASSWORD=your-strong-redis-password
SESSION_SECRET_KEY=your-strong-session-secret
LOBBY_JWT_SECRET=your-strong-jwt-secret
```

### **2. ใช้ HTTPS เสมอ:**
```env
COOKIE_SECURE=true
```

### **3. จำกัด Network Access:**
- ใช้ internal network สำหรับ database connections
- Expose เฉพาะ ports ที่จำเป็น

---

## 📝 **สรุป**

### **ข้อดีของการใช้ Dokploy:**
- ✅ Auto SSL certificates
- ✅ Easy scaling
- ✅ Built-in load balancer (Traefik)
- ✅ Git-based deployment
- ✅ Container health monitoring

### **สิ่งที่ต้องระวัง:**
- ⚠️ Deploy database service ก่อนเสมอ
- ⚠️ ตั้งค่า network ให้ถูกต้อง
- ⚠️ เปลี่ยน passwords ทั้งหมด
- ⚠️ ทดสอบ connections หลัง deploy

---

## 📞 **Support**

หากมีปัญหา:
1. ตรวจสอบ Dokploy logs
2. ตรวจสอบ container logs  
3. ทดสอบ network connectivity
4. ตรวจสอบ environment variables