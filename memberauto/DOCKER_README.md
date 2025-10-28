# 🐳 Docker Setup สำหรับ MemberAuto

## 📦 ไฟล์ Docker ที่สร้างไว้แล้ว

- ✅ `Dockerfile` - Multi-stage build สำหรับ Next.js
- ✅ `docker-compose.yml` - Docker Compose configuration
- ✅ `.dockerignore` - ไฟล์ที่จะถูก ignore ตอน build
- ✅ `next.config.ts` - Next.js configuration พร้อม standalone output

## 🚀 วิธีใช้ Docker

### Development Mode

1. **Build และ Run:**
```bash
docker-compose up -d --build
```

2. **ดู Logs:**
```bash
docker-compose logs -f memberauto
```

3. **Stop:**
```bash
docker-compose down
```

### Production Build

```bash
# Build image
docker build -t memberauto:latest .

# Run container
docker run -p 4000:4000 \
  -e NEXT_PUBLIC_API_URL=https://api.ultra7.uk/api \
  memberauto:latest
```

## 🌐 Ports & URLs

- **Local Port:** 4000
- **Production URLs:**
  - `memberauto.ultra7.uk`
  - `member.mglotto.com`

## ⚙️ Environment Variables

สร้างไฟล์ `.env.local` (สำหรับ development):

```env
NEXT_PUBLIC_API_URL=http://backend:4001/api
PORT=4000
```

ใน Production จะใช้ค่า defaults:
- `NEXT_PUBLIC_API_URL=https://api.ultra7.uk/api`

## 📋 Docker Compose Configuration

```yaml
services:
  memberauto:
    build: .
    ports: 4000:4000
    networks:
      - max_lotto-network  # ใช้ network เดียวกับ services อื่นๆ
    labels:
      # Traefik configuration สำหรับ reverse proxy
      - traefik.enable=true
      - traefik.http.services.memberauto.loadbalancer.server.port=4000
```

## 🔧 Next.js Configuration

- `output: 'standalone'` - สร้าง minimal production image
- `ignoreDuringBuilds: true` - ข้าม TypeScript และ ESLint errors ขณะ build
- `unoptimized: true` - ปิดการ optimize images
- **API Proxy:** `/api/*` → Backend API

## 📝 Production Deployment

### 1. Build และ Push Image

```bash
# Tag image
docker build -t memberauto:latest .

# Push to registry (ถ้ามี)
docker push memberauto:latest
```

### 2. Deploy with Docker Compose

```bash
# ใน production server
docker-compose up -d
```

### 3. Restart Service

```bash
docker-compose restart memberauto
```

## 🔍 Troubleshooting

### Port 4000 ถูกใช้งานแล้ว

```bash
# เปลี่ยน port ใน docker-compose.yml
ports:
  - "4001:4000"  # ใช้ 4001 แทน
```

### Build fails

```bash
# Clean และ rebuild
docker-compose down
docker system prune -f
docker-compose build --no-cache
```

### Network Connection Issues

```bash
# ตรวจสอบ network
docker network ls

# สร้าง network ถ้ายังไม่มี
docker network create max_lotto-network
```

## 🎯 Health Check

```bash
# ตรวจสอบ container status
docker ps | grep memberauto

# ตรวจสอบ logs
docker-compose logs memberauto

# Test API connectivity
curl http://localhost:4000/api/lottery/periods
```

## 📊 Resource Limits (Optional)

เพิ่มใน `docker-compose.yml`:

```yaml
services:
  memberauto:
    deploy:
      resources:
        limits:
          cpus: '1'
          memory: 1G
        reservations:
          cpus: '0.5'
          memory: 512M
```

## 🔐 Security

- ✅ Non-root user (`nextjs`)
- ✅ Minimal base image (`node:18-alpine`)
- ✅ Multi-stage build (smaller image)
- ✅ `.dockerignore` (exclude sensitive files)

