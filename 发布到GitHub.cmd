@echo off
rem 双击即可把本地改动发布到 https://pmalkaiah87-ctrl.github.io/
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "deploy-pages.ps1"
pause
