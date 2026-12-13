@echo off
title Smart Weather Planner
echo Starting Smart Weather-Based Travel ^& Activity Planner...
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Please install the LTS version from https://nodejs.org
  pause
  exit /b
)

if not exist backend\node_modules (
  echo Installing backend packages, please wait...
  pushd backend && call npm install && popd
)
if not exist frontend\node_modules (
  echo Installing frontend packages, please wait...
  pushd frontend && call npm install && popd
)

start "Weather Planner Backend" cmd /k "cd backend && npm start"
timeout /t 3 /nobreak >nul
start "Weather Planner Frontend" cmd /k "cd frontend && npm run dev"
timeout /t 5 /nobreak >nul
start http://localhost:5173

echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo Keep both black windows open while using the app.
pause
