# PowerShell script to kill process using port 3020
$Port = 3020

Write-Host "Checking for process using port $Port..." -ForegroundColor Cyan

try {
    $connection = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
    
    if ($connection) {
        $processId = $connection.OwningProcess
        $process = Get-Process -Id $processId -ErrorAction SilentlyContinue
        
        if ($process) {
            Write-Host "Found process: $($process.ProcessName) (PID: $processId)" -ForegroundColor Yellow
            Write-Host "Path: $($process.Path)" -ForegroundColor Gray
            Write-Host "Stopping process..." -ForegroundColor Red
            
            Stop-Process -Id $processId -Force -ErrorAction Stop
            
            Write-Host "Process stopped successfully!" -ForegroundColor Green
        } else {
            Write-Host "Process not found (may have been stopped already)" -ForegroundColor Yellow
        }
    } else {
        Write-Host "Port $Port is not in use" -ForegroundColor Green
    }
} catch {
    Write-Host "Error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Try running PowerShell as Administrator" -ForegroundColor Yellow
}

