# Redis Troubleshooting Script
Write-Host "🔧 Redis Connection Troubleshooting" -ForegroundColor Cyan

Write-Host "`n1️⃣ Testing simple Redis setup..." -ForegroundColor Yellow
Write-Host "Stopping all containers..."
docker-compose down 2>$null
docker-compose -f docker-compose.simple.yml down 2>$null

Write-Host "`n2️⃣ Starting Redis only..." -ForegroundColor Yellow
docker-compose -f docker-compose.simple.yml up redis -d

Write-Host "`n3️⃣ Waiting for Redis to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host "`n4️⃣ Testing Redis connection..." -ForegroundColor Yellow
docker run --rm --network host redis:7.2-alpine redis-cli -h localhost -p 6379 -a PETKr1cRBP4MZsTK8Y3vbwnvgyFC3RZk4cjfkd ping

Write-Host "`n5️⃣ Checking Redis container status..." -ForegroundColor Yellow
docker-compose -f docker-compose.simple.yml ps

Write-Host "`n6️⃣ Redis container logs..." -ForegroundColor Yellow
docker-compose -f docker-compose.simple.yml logs redis

Write-Host "`n7️⃣ Network information..." -ForegroundColor Yellow
docker network ls
docker inspect bridge

Write-Host "`n8️⃣ Starting home service..." -ForegroundColor Yellow
docker-compose -f docker-compose.simple.yml up home --build -d

Write-Host "`n9️⃣ Final status check..." -ForegroundColor Yellow
docker-compose -f docker-compose.simple.yml ps

Write-Host "`n🔟 Home service logs..." -ForegroundColor Yellow
docker-compose -f docker-compose.simple.yml logs --tail=20 home

Write-Host "`n✅ Troubleshooting complete!" -ForegroundColor Green
Write-Host "If issues persist, try:" -ForegroundColor White
Write-Host "  docker-compose -f docker-compose.simple.yml down" -ForegroundColor Gray
Write-Host "  docker system prune -f" -ForegroundColor Gray
Write-Host "  docker-compose -f docker-compose.simple.yml up --build" -ForegroundColor Gray