@echo off
setlocal enabledelayedexpansion

echo ===================================================
echo   EDPS Backend API - Service Launcher (Port 8081)
echo ===================================================

echo Checking MySQL Database on port 3306...
netstat -ano | findstr :3306 | findstr LISTENING >nul 2>&1
if %errorlevel% neq 0 (
    echo [!] MySQL is not running on port 3306.
    echo [*] Starting MySQL from XAMPP...
    if exist "C:\xampp\mysql_start.bat" (
        start "EDPS - MySQL Service (Port 3306)" /min cmd /c "C:\xampp\mysql_start.bat"
    ) else if exist "C:\xampp\mysql\bin\mysqld.exe" (
        start "EDPS - MySQL Service (Port 3306)" /min "C:\xampp\mysql\bin\mysqld.exe" --defaults-file="C:\xampp\mysql\bin\my.ini" --standalone
    )
    
    echo [*] Waiting for MySQL to become ready...
    :wait_mysql_loop
    timeout /t 2 /nobreak >nul
    netstat -ano | findstr :3306 | findstr LISTENING >nul 2>&1
    if %errorlevel% neq 0 (
        goto wait_mysql_loop
    )
    echo [OK] MySQL is active and listening on port 3306!
) else (
    echo [OK] MySQL is already running on port 3306.
)

echo.
echo Starting Spring Boot Backend API...
cd /d %~dp0
C:\Users\Abhay\.local\maven\bin\mvn.cmd spring-boot:run
