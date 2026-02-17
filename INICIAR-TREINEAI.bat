@echo off
setlocal
cd /d "%~dp0"

echo ============================================
echo Iniciando TreineAI (web + api)...
echo Web: http://localhost:3000
echo API: http://localhost:3002
echo ============================================
echo.

if exist "apps\web\.next\lock" del /f /q "apps\web\.next\lock" >nul 2>&1
if exist "apps\web\.next\dev\lock" del /f /q "apps\web\.next\dev\lock" >nul 2>&1

call npm run dev

echo.
echo Processo finalizado.
pause
