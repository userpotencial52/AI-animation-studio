@echo off
title FrameForge - Repair Python tools
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0repair-python-tools.ps1"
pause
