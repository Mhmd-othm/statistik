@echo off
setlocal
title Matematisk Statistik (MS1418 / MS1419) Studieportal
cd /d "%~dp0"

where npm >nul 2>&1
if errorlevel 1 (
    echo [FEL] Node.js / npm hittades inte i PATH.
    echo Vänligen installera Node.js från https://nodejs.org/ och försök igen.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo Installerar nödvändiga paket...
    call npm install
    if errorlevel 1 (
        echo [FEL] Kunde inte installera paket.
        pause
        exit /b 1
    )
)

echo Startar Matematisk Statistik Studieportal i din webbläsare...
echo Håll detta fönster öppet under tiden du använder portalen.
echo Avsluta genom att stänga detta fönster eller trycka Ctrl+C.
echo.
call npm run dev -- --open
if errorlevel 1 (
    echo.
    echo [FEL] Applikationen avslutades med ett fel.
    pause
    exit /b 1
)
