@echo off
echo ========================================================
echo   Local Worker Finder - Development Server Starter
echo ========================================================
echo.
echo [1/2] Starting Backend REST API on http://localhost:5000 ...
start "LWF Backend" cmd /k "cd backend && npm run dev"

echo [2/2] Starting Next.js Frontend on http://localhost:3000 ...
start "LWF Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo Both servers are launching in separate windows!
echo Frontend: http://localhost:3000
echo Backend API: http://localhost:5000
echo.
pause
