# Ultra7 LINE Official Account - Docker Deployment

## 🐳 Docker Files

### สำหรับ Dokploy Deployment

โปรเจกต์นี้ได้เตรียมไฟล์ Docker สำหรับ deploy บน Dokploy แล้ว:

#### ไฟล์ที่สำคัญ:
- `Dockerfile` - สำหรับสร้าง Docker image
- `docker-compose.yml` - สำหรับรัน multi-container
- `.dockerignore` - ไฟล์ที่ไม่ต้องรวมใน image
- `healthcheck.js` - สำหรับ health check

## 🚀 การ Deploy บน Dokploy

### 1. เตรียม Environment Variables

ใน Dokploy Dashboard ให้ตั้งค่า Environment Variables:

```bash
CHANNEL_ACCESS_TOKEN=51dTaT5/72jCg+4N1hSQ7MOVi3M687nh1ISNmhabLAUPn+dstPbnxs6Ugg/ERzQZ9UOwtEsNenznBYSb1RZTsrqcfaoOjgft5/FhcBcDJGcRnBKc/K0Xdk1N5v6RomMcG55GYwPl/5ZxxqTdY3/vVAdB04t89/1O/w1cDnyilFU=
CHANNEL_SECRET=1bf84ceb03d99944ce35353862a77c6a
CHANNEL_ID=2006606075
NODE_ENV=production
PORT=3000
```

### 2. วิธีการ Deploy

#### Option 1: Git Repository
1. Push โค้ดไปยัง Git repository (GitHub, GitLab)
2. ใน Dokploy สร้าง new application
3. เลือก "From Git Repository"
4. ใส่ URL repository
5. ตั้งค่า Environment Variables
6. Deploy!

#### Option 2: Docker Compose
1. Upload โปรเจกต์ทั้งหมดไปยัง server
2. ใช้ `docker-compose up -d`

### 3. การตั้งค่า Dokploy

```yaml
# Dokploy Configuration
name: ultra7-line-oa
type: docker
buildPath: .
dockerfile: Dockerfile
port: 3000

# Environment Variables (ตั้งผ่าน Dokploy UI)
CHANNEL_ACCESS_TOKEN: "your-token-here"
CHANNEL_SECRET: "your-secret-here"
CHANNEL_ID: "your-channel-id"
NODE_ENV: "production"
PORT: "3000"

# Health Check
healthCheckPath: /health
healthCheckInterval: 30
healthCheckTimeout: 10
healthCheckRetries: 3
```

## 🛠️ Local Testing

### Build Docker Image
```bash
docker build -t ultra7-line-oa .
```

### Run Docker Container
```bash
docker run -d \
  --name ultra7-line-oa \
  -p 3000:3000 \
  -e CHANNEL_ACCESS_TOKEN="your-token" \
  -e CHANNEL_SECRET="your-secret" \
  -e CHANNEL_ID="your-id" \
  ultra7-line-oa
```

### Using Docker Compose
```bash
# สร้างไฟล์ .env ก่อน
cp .env.example .env

# แก้ไขค่าใน .env ตามจริง
# จากนั้นรัน
docker-compose up -d
```

### Check Logs
```bash
docker logs ultra7-line-oa
```

### Stop Container
```bash
docker stop ultra7-line-oa
docker rm ultra7-line-oa
```

## 📋 Health Check Endpoints

- **Health Check**: `https://your-domain.com/health`
- **Webhook**: `https://your-domain.com/webhook`
- **Status**: `https://your-domain.com/`

## 🔧 Troubleshooting

### Common Issues:

1. **Port Already in Use**
   ```bash
   # เปลี่ยน port ใน environment variable
   PORT=3001
   ```

2. **Environment Variables ไม่ทำงาน**
   - ตรวจสอบใน Dokploy Environment Settings
   - ใช้ double quotes สำหรับค่าที่มี special characters

3. **Health Check Failed**
   - ตรวจสอบว่า `/health` endpoint respond
   - ดู logs: `docker logs container-name`

4. **LINE Webhook ไม่ทำงาน**
   - ตรวจสอบ SSL certificate
   - Webhook URL ต้องเป็น HTTPS
   - ตรวจสอบ Channel Secret validation

## 🔄 Auto Deploy

Dokploy รองรับ auto-deploy จาก Git webhook:

1. ตั้งค่า Git webhook ใน repository
2. กำหนด deploy branch (เช่น `main`)
3. ทุกครั้งที่ push จะ auto-deploy ใหม่

## 📊 Monitoring

ตรวจสอบสถานะ app ได้จาก:
- Dokploy Dashboard
- Health check endpoint
- Application logs
- Container metrics

---

🚀 **Ready for Production!** 
App นี้พร้อมสำหรับการใช้งานจริงบน Dokploy แล้วครับ