@echo off
title Antigram - Climate Action Platform
cd /d "%~dp0"

:: If running from root directory, enter Antigram folder
if exist "Antigram\index.html" (
    cd Antigram
)

if not exist "index.html" (
    echo ========================================================
    echo  [ERROR] index.html not found!
    echo  Please ensure launch.bat is in the Antigram workspace.
    echo ========================================================
    pause
    exit /b 1
)

set PORT=8000

echo ========================================================
echo             ANTIGRAM CLIMATE ACTION PLATFORM
echo ========================================================
echo.
echo Starting local web server on port %PORT%...
echo.

:: Check if Python is available
where python >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [✓] Python detected. Launching local HTTP server...
    start "" cmd /c "timeout /t 1 /nobreak >nul & start http://localhost:%PORT%"
    echo [✓] Opening http://localhost:%PORT% in your default browser...
    echo.
    echo --------------------------------------------------------
    echo  Antigram is running at: http://localhost:%PORT%
    echo  Leave this window open while using the app.
    echo  Press Ctrl+C or close this window to stop the server.
    echo --------------------------------------------------------
    echo.
    python -m http.server %PORT%
    goto :end
)

:: Check if Node / npx is available as fallback
where npx >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [✓] Node.js/npx detected. Launching local HTTP server...
    start "" cmd /c "timeout /t 1 /nobreak >nul & start http://localhost:%PORT%"
    echo [✓] Opening http://localhost:%PORT% in your default browser...
    echo.
    echo --------------------------------------------------------
    echo  Antigram is running at: http://localhost:%PORT%
    echo  Leave this window open while using the app.
    echo  Press Ctrl+C or close this window to stop the server.
    echo --------------------------------------------------------
    echo.
    npx --yes serve -l %PORT%
    goto :end
)

:: Direct browser fallback if neither Python nor Node is installed
echo [!] Neither Python nor Node.js detected on PATH.
echo [✓] Opening index.html directly in your default browser...
start "" index.html

:end
