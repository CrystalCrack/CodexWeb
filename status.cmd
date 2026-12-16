@echo off
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0manage.ps1" status
pause
