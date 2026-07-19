@echo off
SETLOCAL EnableDelayedExpansion
title Spring Boot Backend Runner

echo ==================================================
echo      DIGITAL DECLUTTER ASSISTANT RUNNER
echo ==================================================

:: 1. Check if Java is installed
java -version >nul 2>&1
if %ERRORLEVEL% neq 0 (
    echo [ERROR] Java (JDK) is not installed or not in system PATH.
    echo Please install Java 17 or higher from https://adoptium.net/ and try again.
    pause
    exit /b 1
)
echo [SUCCESS] Java JDK is installed.

:: 2. Check if Maven is installed, if not, download a portable copy
where mvn >nul 2>&1
if %ERRORLEVEL% eq 0 (
    echo [SUCCESS] Maven is already installed globally.
    set MVN_CMD=mvn
    goto run_app
)

echo [INFO] Global Maven not detected. Setting up portable Maven...
set MAVEN_VERSION=3.9.6
set MAVEN_DIR=%~dp0apache-maven-%MAVEN_VERSION%

if not exist "%MAVEN_DIR%\bin\mvn.cmd" (
    echo [INFO] Downloading Apache Maven %MAVEN_VERSION%...
    powershell -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -Uri 'https://archive.apache.org/dist/maven/maven-3/%MAVEN_VERSION%/binaries/apache-maven-%MAVEN_VERSION%-bin.zip' -OutFile '%~dp0maven.zip'"
    
    if %ERRORLEVEL% neq 0 (
        echo [ERROR] Failed to download Maven. Check internet connection.
        pause
        exit /b 1
    )
    
    echo [INFO] Extracting Maven...
    powershell -Command "Expand-Archive -Path '%~dp0maven.zip' -DestinationPath '%~dp0'"
    del "%~dp0maven.zip"
)

set MVN_CMD=%MAVEN_DIR%\bin\mvn.cmd
echo [SUCCESS] Portable Maven configured.

:run_app
:: 3. Database Reminders
echo.
echo [IMPORTANT] Database Requirements:
echo 1. Start your local MySQL Server (e.g. via XAMPP or command line).
echo 2. Open MySQL CLI/Workgroup and run:
echo    CREATE DATABASE digital_declutter_db;
echo 3. Run the schema migrations from:
echo    backend\src\main\resources\schema.sql
echo 4. Verify username/password in backend\src\main\resources\application.properties
echo.
set /p confirm="Do you want to compile and start the Spring Boot app now? (Y/N): "
if /i "%confirm%" neq "y" (
    echo Runner exited.
    pause
    exit /b 0
)

echo [INFO] Compiling and starting Spring Boot Application...
call "%MVN_CMD%" spring-boot:run

pause
