@echo off
chcp 65001 >nul
cd /d "%~dp0"
title RAI HQ 3D - servidor local
where node >nul 2>nul || (echo Falta Node.js. Instalalo desde https://nodejs.org y vuelve a abrir este archivo. & pause & exit /b 1)
node scripts\dev-server.mjs --open
pause
