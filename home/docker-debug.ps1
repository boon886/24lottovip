# MGLotto Docker Debug Script
Write-Host "🔍 MGLotto Debug Information" -ForegroundColor Cyan

Write-Host "`n📊 Container Status:" -ForegroundColor Yellow
docker-compose ps

Write-Host "`n🔌 Network Information:" -ForegroundColor Yellow
docker network ls | findstr mglotto

Write-Host "`n🏥 Health Checks:" -ForegroundColor Yellow
docker-compose ps --format "table {{.Name}}\t{{.Status}}"

Write-Host "`n📝 Recent Logs (Home Service):" -ForegroundColor Yellow
docker-compose logs --tail=30 home

Write-Host "`n� External MongoDB Connection Test:" -ForegroundColor Yellow
Write-Host "Using external MongoDB at: 84.247.146.120:27017"

Write-Host "`n📝 Recent Logs (Redis):" -ForegroundColor Yellow  
docker-compose logs --tail=10 redis

Write-Host "`n🔧 Testing Network Connectivity:" -ForegroundColor Yellow
Write-Host "Testing external MongoDB connection..."
docker-compose exec home nslookup 84.247.146.120 2>$null

Write-Host "`nTesting Redis connection from home container..."
docker-compose exec home ping -c 3 redis 2>$null

Write-Host "`n📋 Environment Variables in Home Container:" -ForegroundColor Yellow
docker-compose exec home printenv | findstr -E "(DATABASE_URL|REDIS_URL)"

Write-Host "`n🔍 Container Inspection:" -ForegroundColor Yellow
Write-Host "Home container networks:"
docker inspect mglotto-home --format='{{range .NetworkSettings.Networks}}{{.NetworkID}} {{.IPAddress}}{{end}}'

Write-Host "`nRedis container networks:"
docker inspect mglotto-redis --format='{{range .NetworkSettings.Networks}}{{.NetworkID}} {{.IPAddress}}{{end}}'