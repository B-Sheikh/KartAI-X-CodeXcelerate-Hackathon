@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
    echo Node.js 24 or newer is required.
    pause
    exit /b 1
)
if not exist "node_modules\csv-parse\package.json" (
    call npm.cmd ci
    if errorlevel 1 (
        pause
        exit /b 1
    )
)
node scripts/start-merchant-demo.mjs %*
if errorlevel 1 pause
