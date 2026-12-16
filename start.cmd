@echo off
powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0manage.ps1" start
if errorlevel 1 pause
