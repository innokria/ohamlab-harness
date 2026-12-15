@echo off
cd /d "%~dp0"
node desktop\scripts\run.mjs %*
if errorlevel 1 pause
