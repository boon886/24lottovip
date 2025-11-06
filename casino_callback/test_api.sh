#!/bin/bash

echo "=== Testing API Endpoints ==="

# รอให้เซิร์ฟเวอร์เริ่มทำงาน
echo "Waiting for server..."
sleep 5

echo -e "\n1. Testing basic endpoint..."
curl -s "http://localhost:3355/" || echo "Server not ready"

echo -e "\n2. Testing /getgame with ASKMEBET..."
curl -s "http://localhost:3355/getgame?productId=ASKMEBET" | head -10

echo -e "\n3. Testing /getgame with KINGMAKER..."  
curl -s "http://localhost:3355/getgame?productId=KINGMAKER" | head -10

echo -e "\n4. Testing /api/casino-gamelist..."
curl -s "http://localhost:3355/api/casino-gamelist" | head -20

echo -e "\n=== Done ==="