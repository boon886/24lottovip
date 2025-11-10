# Unity WebGL Slot Game - Docker Setup

## วิธีการรัน

### 1. ใช้ Docker Compose (แนะนำ)
```bash
docker-compose up -d
```

เกมจะรันที่ http://localhost:8080

### 2. ใช้ Docker โดยตรง
```bash
# Build image
docker build -t unity-slotgame .

# Run container
docker run -d -p 8080:80 --name unity-slotgame unity-slotgame
```

## คำสั่งที่มีประโยชน์

### ดู logs
```bash
docker-compose logs -f
```

### หยุดการทำงาน
```bash
docker-compose down
```

### Restart
```bash
docker-compose restart
```

### ลบ container และ image
```bash
docker-compose down
docker rmi unity-slotgame
```

## การตั้งค่า

- **Port**: เกมจะรันที่ port 8080 (สามารถเปลี่ยนได้ในไฟล์ docker-compose.yml)
- **Nginx**: ใช้ nginx เป็น web server พร้อมการตั้งค่าสำหรับ Unity WebGL
- **Compression**: รองรับไฟล์ Brotli compression (.br)
- **CORS**: ตั้งค่า headers ที่จำเป็นสำหรับ Unity WebGL

## หมายเหตุ

- ตรวจสอบให้แน่ใจว่า Docker และ Docker Compose ติดตั้งแล้ว
- ไฟล์เกมทั้งหมดจะถูก copy เข้าไปใน container
- Container จะ restart อัตโนมัติถ้าหยุดทำงาน