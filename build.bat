@echo off
where node >nul 2>nul || (echo Please install Node.js LTS from https://nodejs.org first, then run this again. & pause & exit /b)
call npm install
call npm run build
echo.
echo Done. Your .exe files are in the "dist" folder.
explorer dist
pause
