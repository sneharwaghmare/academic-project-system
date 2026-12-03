@echo off
title Academic System - Frontend Web Portal
echo Starting Frontend Web Portal on http://localhost:5173 ...
cd /d %~dp0frontend
npm run dev
pause
