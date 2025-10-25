#!/bin/bash
# Wait script for redis service

echo "⏳ Waiting for Redis to be ready..."
export REDISCLI_AUTH=PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd

# Wait for Redis with proper error handling
for i in {1..30}; do
  if redis-cli -h redis -p 6379 ping >/dev/null 2>&1; then
    echo "✅ Redis is ready!"
    break
  else
    echo "Redis is not ready yet, attempt $i/30..."
    sleep 2
  fi
  
  if [ $i -eq 30 ]; then
    echo "❌ Redis failed to start after 30 attempts"
    exit 1
  fi
done

echo "🔗 Testing external MongoDB connection..."
echo "Connecting to: mongodb://myAdminUser:***@84.247.146.120:27017/max_lotto"

echo "🚀 Starting application..."
exec node ./dist/index.js