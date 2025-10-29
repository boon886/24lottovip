#!/bin/bash

# CORS Fix Script - Restart Backend Server
echo "🔧 CORS Fix Script - Restarting Backend Server..."

# Navigate to Backend directory
cd /Users/iamhero/Documents/max_project/Backend

# Check if PM2 is running
if command -v pm2 &> /dev/null; then
    echo "🔄 Restarting Backend with PM2..."
    pm2 restart backend
    pm2 logs backend --lines 20
elif command -v nodemon &> /dev/null; then
    echo "🔄 Restarting Backend with Nodemon..."
    pkill -f "nodemon"
    nodemon app.js &
elif command -v node &> /dev/null; then
    echo "🔄 Restarting Backend with Node..."
    pkill -f "node.*app.js"
    node app.js &
else
    echo "❌ No Node.js process manager found"
    exit 1
fi

echo "✅ Backend server restarted successfully!"
echo "🔍 Check the logs above for CORS configuration"
echo "🌐 Test the API at: https://api.ultra7.uk/api/users/ensure"
