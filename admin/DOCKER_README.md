# Admin Service - Docker Configuration

## ภาพรวม
Admin service เป็น Express.js application ที่ใช้ EJS template engine สำหรับ admin dashboard ของระบบ MG Lotto

## Docker Files

### 1. `Dockerfile`
- ใช้ Node.js 18 Alpine image เป็น base
- Install dependencies และ copy source code
- เพิ่ม security layer ด้วย non-root user
- มี health check endpoint `/health`
- Expose port 4006

### 2. `docker-compose.dev.yml`
- สำหรับ development environment
- Mount source code เป็น volume สำหรับ hot reload
- ใช้ `npm run dev` (nodemon)

### 3. Integration ใน `docker-compose.full.yml`
- สำหรับ production environment
- ใช้ Traefik proxy สำหรับ routing
- Domain: `admin.mglotto.com`
- SSL certificate auto-generated

## การใช้งาน

### Development Mode
```bash
# ใน admin directory
docker-compose -f docker-compose.dev.yml up --build

# หรือ run standalone
docker build -t mglotto-admin .
docker run -p 4006:4006 \
  -e NODE_ENV=development \
  -e MONGO_URL=mongodb://... \
  mglotto-admin
```

### Production Mode (Full Stack)
```bash
# ใน project root
docker-compose -f docker-compose.full.yml up admin --build
```

### Build เฉพาะ Admin Service
```bash
# ใน project root
docker-compose -f docker-compose.full.yml build admin
```

## Environment Variables

### Required
- `MONGO_URL` - MongoDB connection string
- `SESSION_SECRET` - Secret key สำหรับ sessions
- `JWT_SECRET` - Secret key สำหรับ JWT tokens

### Optional
- `PORT` - Port number (default: 4006)
- `NODE_ENV` - Environment (development/production)

## Service Endpoints

### Internal
- `http://localhost:4006` - Admin dashboard
- `http://localhost:4006/health` - Health check

### External (Production)
- `https://admin.mglotto.com` - Admin dashboard
- SSL enabled พร้อม auto-renewal

## Network Configuration

### Production
- Network: `mglotto-network` (external)
- Traefik proxy routing
- SSL termination ที่ proxy level

### Development
- Network: `admin-network` (bridge)
- Direct port mapping 4006:4006

## Dependencies
- MongoDB (external database)
- Redis (สำหรับ session storage - optional)

## Health Check
```bash
# ตรวจสอบสถานะ service
curl http://localhost:4006/health

# Response:
{
  "status": "healthy",
  "timestamp": "2025-08-19T...",
  "service": "admin"
}
```

## Volume Mounts (Development)
```yaml
volumes:
  - .:/app                # Source code
  - /app/node_modules     # Node modules (excluded)
```

## Security Features
- Helmet.js สำหรับ security headers
- Non-root user ใน container
- Session-based authentication
- CSP (Content Security Policy)

## Logs
```bash
# ดู logs ของ admin service
docker logs mglotto-admin

# Follow logs
docker logs -f mglotto-admin
```

## Troubleshooting

### Common Issues

1. **Port already in use**
```bash
# เปลี่ยน port ใน docker-compose หรือ stop service ที่ใช้ port 4006
lsof -ti:4006 | xargs kill -9
```

2. **MongoDB connection failed**
```bash
# ตรวจสอบ MONGO_URL และ network connectivity
docker exec mglotto-admin ping 82.112.238.186
```

3. **Static files ไม่ load**
```bash
# ตรวจสอบ CSP settings ใน app.js
# หรือ check file permissions
```

### Debug Commands
```bash
# เข้าไปใน container
docker exec -it mglotto-admin sh

# ตรวจสอบ environment variables
docker exec mglotto-admin env

# ตรวจสอบ process
docker exec mglotto-admin ps aux
```

## Development Workflow

1. **สร้าง feature ใหม่**
```bash
docker-compose -f docker-compose.dev.yml up
# Code changes จะ auto-reload
```

2. **Test production build**
```bash
docker build -t mglotto-admin .
docker run -p 4006:4006 mglotto-admin
```

3. **Deploy to production**
```bash
# Rebuild และ restart service
docker-compose -f docker-compose.full.yml up --build -d admin
```




















