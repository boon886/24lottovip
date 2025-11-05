FROM node:20-alpine AS base
WORKDIR /app

# ติดตั้ง dependencies แบบแยกเลเยอร์
COPY package*.json ./
RUN npm ci --omit=dev

# คัดลอกซอร์สโค้ด
COPY src ./src
COPY public ./public

# ค่าดีฟอลต์ของพอร์ตและ env
ENV PORT=3010
EXPOSE 3010

# รันแอป
CMD ["node", "src/index.js"]

