@echo off
setlocal enabledelayedexpansion

echo ===================================================
echo     Early Dropout Prediction System (EDPS)
echo                Starting Services
echo ===================================================

echo [0/3] Verifying MySQL Database on port 3306...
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
echo [1/3] Starting Python ML Microservice on port 5001...
start "EDPS - ML Service (Port 5001)" cmd /k "cd /d %~dp0ml && python -m uvicorn service.app:app --host 0.0.0.0 --port 5001"

echo [2/3] Starting Spring Boot Backend API on port 8081...
start "EDPS - Backend API (Port 8081)" cmd /k "cd /d %~dp0backend && C:\Users\Abhay\.local\maven\bin\mvn.cmd spring-boot:run"

echo [3/3] Starting React Frontend Web App on port 5173...
start "EDPS - Frontend (Port 5173)" cmd /k "cd /d %~dp0frontend && npm.cmd run dev"

echo.
echo ===================================================
echo   All services have been launched successfully!
echo.
echo   - Web Portal:   http://localhost:5173
echo   - Backend API:  http://localhost:8081/api
echo   - ML Service:   http://localhost:5001/docs
echo   - MySQL DB:     localhost:3306 (edps)
echo ===================================================
