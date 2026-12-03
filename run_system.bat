@echo off
title Webdroid Academic Project Monitoring System Launcher
echo ========================================================================
echo  PROJECT MANAGEMENT ^& ACADEMIC PROJECT MONITORING SYSTEM
echo  Organization: Webdroid Edutech LLP
echo ========================================================================
echo.
echo [1/3] Starting Backend Server on port 5000...
start "Academic System - Backend API" cmd /k "cd /d %~dp0backend && node server.js"

timeout /t 3 /nobreak >nul

echo [2/3] Starting Frontend Server on port 5173...
start "Academic System - Frontend Web Portal" cmd /k "cd /d %~dp0frontend && npm run dev"

timeout /t 3 /nobreak >nul

echo [3/3] Opening Web Portal in default browser...
start http://localhost:5173

echo.
echo ========================================================================
echo  System is running!
echo  Backend:  http://localhost:5000
echo  Frontend: http://localhost:5173
echo.
echo  Manager Login: manager@academicportal.com / Manager@2026
echo  Student Login: rahul.sharma@college.edu   / Student@2026
echo ========================================================================
echo.
pause
