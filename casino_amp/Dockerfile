# ใช้ Node.js official image เวอร์ชัน LTS
FROM node:18-alpine AS base

# ตั้งค่า working directory
WORKDIR /app

# คัดลอก package files
COPY package*.json ./

# ติดตั้ง dependencies ทั้งหมด (เพื่อให้แน่ใจว่า package-lock.json ถูกต้อง)
RUN npm install --legacy-peer-deps

# Prune dev dependencies
RUN npm prune --production

# คัดลอก source code ทั้งหมด
COPY . .

# สร้าง user non-root เพื่อความปลอดภัย
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# เปลี่ยน ownership ของไฟล์
RUN chown -R nodejs:nodejs /app

# เปลี่ยนเป็น user non-root
USER nodejs

# เปิด port
EXPOSE 3020

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3020/api/health', (r) => {process.exit(r.statusCode === 200 ? 0 : 1)})"

# รัน application
CMD ["node", "server.js"]

