@echo off
title Chay thu nhanh (40 giay dau)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0nang_cap_video.ps1" -ThuNhanh %*
echo.
pause
