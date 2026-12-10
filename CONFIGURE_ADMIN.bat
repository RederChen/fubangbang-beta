@echo off
setlocal
cd /d "%~dp0"
echo Fubangbang - Configure reviewer account
echo Register a separate reviewer account in the application first.
echo Stop the running backend before applying this setting.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install Node.js 24 or newer.
  pause
  exit /b 1
)
node scripts/configure_admin.js
if errorlevel 1 (
  echo Configuration failed. See the message above.
  pause
  exit /b 1
)
echo Restart START_BETA_SPRINT5.bat to apply the role.
pause
