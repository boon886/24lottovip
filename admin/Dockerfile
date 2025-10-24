# ใช้ Node.js image เป็น base
FROM node:18-alpine

# ตั้งค่า working directory
WORKDIR /app

# คัดลอก package files เพื่อ install dependencies
COPY package*.json ./

# Install dependencies และ curl สำหรับ health check
ARG NODE_ENV=production
RUN if [ "$NODE_ENV" = "development" ] ; then npm install ; else npm install --production ; fi && \
    apk add --no-cache curl

# คัดลอกโค้ดทั้งหมด
COPY . .

# สร้าง user สำหรับ security
RUN addgroup -g 1001 -S nodejs
RUN adduser -S admin -u 1001

# เปลี่ยน ownership ของ files
RUN chown -R admin:nodejs /app
USER admin

# Expose port
EXPOSE 4006

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:4006/health || exit 1

# Start command
CMD ["npm", "start"]


