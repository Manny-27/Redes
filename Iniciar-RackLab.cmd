@echo off
setlocal
cd /d "%~dp0"
if not exist node_modules\vite\bin\vite.js (
 call npm ci
 if errorlevel 1 goto error
)
curl.exe -fsS --max-time 2 http://127.0.0.1:5188/ 2>nul | findstr /C:"RackLab Pro" >nul
if not errorlevel 1 (
 start "" "http://127.0.0.1:5188/"
 exit /b 0
)
call npm run dev -- --open
if not errorlevel 1 exit /b 0
:error
echo No se pudo iniciar RackLab. Verifica Node.js y el puerto 5188.
pause
