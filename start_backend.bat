@echo off
title Academic System - Backend API Server
echo Starting Backend API Server on http://localhost:5000 ...
cd /d %~dp0backend
node server.js
pause
