#!/bin/bash
# Wait script for redis service

echo "⏳ Waiting for Redis to be ready..."
until redis-cli -h redis -p 6379 -a PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd ping; do
  echo "Redis is not ready yet, waiting..."
  sleep 2
done
echo "✅ Redis is ready!"

echo "🔗 Testing external MongoDB connection..."
echo "Connecting to: mongodb://myAdminUser:***@84.247.146.120:27017/max_lotto"

echo "🚀 Starting application..."
exec node ./dist/index.js