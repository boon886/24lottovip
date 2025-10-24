FROM node:18-alpine

# Install system dependencies including MongoDB tools
RUN apk add --no-cache \
    bash \
    mongodb-tools \
    tar \
    gzip \
    curl \
    && rm -rf /var/cache/apk/*

WORKDIR /app

# Copy package files first for better caching
COPY package*.json ./

# Install dependencies (including backup dependencies)
RUN npm install

# Copy source code
COPY . .

# Set execute permissions for backup scripts
RUN chmod +x scripts/backup.sh

# Create backup directories
RUN mkdir -p temp_backups logs

# Expose port
EXPOSE 4001

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:4001/hello || exit 1

# Start the application
CMD ["node", "app.js"]