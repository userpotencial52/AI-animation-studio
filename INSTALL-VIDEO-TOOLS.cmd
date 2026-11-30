@echo off
title FrameForge - Video tools installation
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0install-video-tools.ps1"
pause
