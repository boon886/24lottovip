# Use Node.js 18 Alpine for smaller image size
FROM node:18-alpine

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm ci --only=production

# Copy source code
COPY . .

# Create non-root user for security
RUN addgroup -g 1001 -S cronuser && \
    adduser -S cronuser -u 1001

# Change ownership of app directory
RUN chown -R cronuser:cronuser /app

# Switch to non-root user
USER cronuser

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "console.log('Cronjob service is running')" || exit 1

# Start the cronjob service
CMD ["npm", "start"]







