@echo off
title Academic System - Database Setup
echo ========================================================================
echo  Importing MySQL Database: academic_project_management
echo  Organization: Webdroid Edutech LLP
echo ========================================================================
echo.

where mysql >nul 2>nul
if %ERRORLEVEL% equ 0 (
    echo Found MySQL in PATH. Importing schema and seed data...
    mysql -u root -e "CREATE DATABASE IF NOT EXISTS academic_project_management;"
    mysql -u root academic_project_management < "%~dp0academic_project_management.sql"
    echo.
    echo [SUCCESS] Database imported successfully!
) else if exist "C:\xampp\mysql\bin\mysql.exe" (
    echo Found XAMPP MySQL. Importing schema and seed data...
    "C:\xampp\mysql\bin\mysql.exe" -u root -e "CREATE DATABASE IF NOT EXISTS academic_project_management;"
    "C:\xampp\mysql\bin\mysql.exe" -u root academic_project_management < "%~dp0academic_project_management.sql"
    echo.
    echo [SUCCESS] Database imported successfully via XAMPP MySQL!
) else (
    echo [NOTICE] MySQL CLI not detected automatically.
    echo Please import academic_project_management.sql using phpMyAdmin or MySQL Workbench.
)
echo.
pause
