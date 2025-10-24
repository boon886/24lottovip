# Debug script for checking lotto periods and restarting server

Write-Host "=== MG LOTTO Debug Script ===" -ForegroundColor Cyan
Write-Host "Database: MG LOTTO at 82.112.238.186:57017" -ForegroundColor Green
Write-Host "Collection: lotto_periods" -ForegroundColor Green

# ตรวจสอบการเชื่อมต่อ network
Write-Host "`nChecking network connectivity..." -ForegroundColor Yellow
$ping = Test-Connection -ComputerName 82.112.238.186 -Count 2 -Quiet
if ($ping) {
    Write-Host "✅ Network connection to database server: OK" -ForegroundColor Green
} else {
    Write-Host "❌ Network connection to database server: FAILED" -ForegroundColor Red
    Write-Host "Please check your internet connection or firewall settings" -ForegroundColor Yellow
}

# ตรวจสอบข้อมูลใน MongoDB
Write-Host "`nStep 1: Testing database connection..." -ForegroundColor Yellow
try {
    node simple_test.js
    Write-Host "Database connection test completed" -ForegroundColor Green
} catch {
    Write-Host "Database connection test failed: $_" -ForegroundColor Red
}

Write-Host "`nStep 2: Checking lotto_periods with MongoDB driver..." -ForegroundColor Yellow
try {
    node check_lotto_periods.js
    Write-Host "lotto_periods check completed" -ForegroundColor Green
} catch {
    Write-Host "lotto_periods check failed: $_" -ForegroundColor Red
}

# รอให้ผู้ใช้ดู output
Write-Host "`nPress any key to continue to restart server..." -ForegroundColor Green
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

# หยุด server ที่กำลังรันอยู่ (ถ้ามี)
Write-Host "`nStep 3: Stopping existing server..." -ForegroundColor Yellow
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force

# รอสักครู่
Start-Sleep -Seconds 2

# เริ่ม server ใหม่
Write-Host "`nStep 4: Starting development server..." -ForegroundColor Yellow
Write-Host "Server will start at: http://localhost:3000" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Red

npm run dev 