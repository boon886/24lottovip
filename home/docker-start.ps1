# MGLotto Docker Startup Script
Write-Host "🚀 Starting MGLotto Home Services..." -ForegroundColor Green

# Stop any existing containers
Write-Host "⏹️  Stopping existing containers..." -ForegroundColor Yellow
docker-compose down

# Remove any orphaned containers
Write-Host "🧹 Cleaning up orphaned containers..." -ForegroundColor Yellow
docker-compose down --remove-orphans

# Pull latest images
Write-Host "⬇️  Pulling latest images..." -ForegroundColor Cyan
docker-compose pull

# Build and start services
Write-Host "🏗️  Building and starting services..." -ForegroundColor Cyan
docker-compose up --build -d

# Wait for services to be healthy
Write-Host "⏳ Waiting for services to be healthy..." -ForegroundColor Cyan
Start-Sleep -Seconds 10

# Check service status
Write-Host "📊 Checking service status..." -ForegroundColor Cyan
docker-compose ps

# Show logs
Write-Host "📝 Showing recent logs..." -ForegroundColor Cyan
docker-compose logs --tail=20

Write-Host "✅ Setup complete! Services should be running on:" -ForegroundColor Green
Write-Host "   🌐 Home Service: http://localhost:3000" -ForegroundColor White
Write-Host "   🗄️  MongoDB: localhost:27017" -ForegroundColor White
Write-Host "   📦 Redis: localhost:6379" -ForegroundColor White
Write-Host ""
Write-Host "Use 'docker-compose logs -f' to follow logs" -ForegroundColor Yellow