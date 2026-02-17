@echo off
setlocal
cd /d "%~dp0"

echo ============================================
echo Liberando portas 3000, 3001 e 3002...
echo ============================================
echo.

powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "$ports = 3000,3001,3002; foreach ($p in $ports) { " ^
  "  $conns = Get-NetTCPConnection -LocalPort $p -ErrorAction SilentlyContinue; " ^
  "  if ($conns) { " ^
  "    $pids = $conns | Select-Object -ExpandProperty OwningProcess -Unique; " ^
  "    foreach ($procId in $pids) { " ^
  "      try { Stop-Process -Id $procId -Force -ErrorAction Stop; Write-Host ('Porta ' + $p + ' liberada (PID ' + $procId + ')') } " ^
  "      catch { Write-Host ('Falha ao encerrar PID ' + $procId + ' na porta ' + $p) } " ^
  "    } " ^
  "  } else { " ^
  "    Write-Host ('Porta ' + $p + ' ja estava livre') " ^
  "  } " ^
  "}; " ^
  "Write-Host ''; " ^
  "Write-Host 'Verificacao final:'; " ^
  "Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue | " ^
  "Where-Object { $_.LocalPort -in 3000,3001,3002 } | " ^
  "Select-Object LocalAddress,LocalPort,State,OwningProcess | Format-Table -AutoSize"

echo.
echo Concluido.
pause
