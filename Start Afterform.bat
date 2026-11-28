@echo off
setlocal
cd /d "%~dp0"

where npm.cmd >nul 2>&1
if errorlevel 1 (
    echo Node.js 24 or newer is required to run Afterform.
    pause
    exit /b 1
)

if not exist "node_modules\csv-parse\package.json" (
    call npm.cmd ci
    if errorlevel 1 (
        echo Dependency installation failed.
        pause
        exit /b 1
    )
)

echo Merchant portal: http://localhost:4176/merchant.html
echo Keep this window open while using Afterform.
call npm.cmd start
set "afterformExit=%errorlevel%"
if not "%afterformExit%"=="0" pause
exit /b %afterformExit%
