@echo off
setlocal
cd /d "%~dp0"
title Fubangbang Beta Sprint 2 - Local Application
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 24 or newer, then run this file again.
  pause
  exit /b 1
)
node -e "process.exit(Number(process.versions.node.split('.')[0]) >= 24 ? 0 : 1)"
if errorlevel 1 (
  pause
  exit /b 1
)
if not exist "backend\.venv\Scripts\python.exe" (
  echo First launch: preparing Python dependencies. Internet access is required.
  echo Python 3.11 or newer must be installed and available as python.
  node scripts\setup_backend.js
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
echo Open http://127.0.0.1:8080/ after the service is ready.
echo Keep this window open. Press Ctrl+C to stop the application.
node scripts\start_delivery.js
pause
