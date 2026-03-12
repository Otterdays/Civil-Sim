@echo off
echo ========================================
echo   Civil-Sim - Civilization Simulator
echo ========================================
echo.

REM Check if Python is available for simple server
python --version >nul 2>&1
if %errorlevel% == 0 (
    echo Starting server with Python...
    start "" http://localhost:8000
    python -m http.server 8000
    goto :end
)

REM Check if Node/npx is available
npx --version >nul 2>&1
if %errorlevel% == 0 (
    echo Starting server with npx serve...
    start "" http://localhost:3000
    npx -y serve .
    goto :end
)

REM Fallback: just open the file directly
echo No local server found. Opening directly in browser...
echo (For best experience, install Node.js or Python)
start "" "%~dp0index.html"

:end
pause
