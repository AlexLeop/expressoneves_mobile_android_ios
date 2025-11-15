# Script para matar processos na porta 8081
Write-Host "Liberando porta 8081..." -ForegroundColor Yellow

$connections = Get-NetTCPConnection -LocalPort 8081 -ErrorAction SilentlyContinue

if ($connections) {
    $connections | ForEach-Object {
        $processId = $_.OwningProcess
        $process = Get-Process -Id $processId -ErrorAction SilentlyContinue
        if ($process) {
            Write-Host "Matando processo $processId ($($process.ProcessName))..." -ForegroundColor Yellow
            Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
        }
    }
    Write-Host "✓ Porta 8081 liberada" -ForegroundColor Green
    Start-Sleep -Seconds 2
} else {
    Write-Host "✓ Porta 8081 já está livre" -ForegroundColor Green
}

