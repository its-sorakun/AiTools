@echo off
rem Starts the FoodScanner Flask server in a new window and exposes port 5000 via ngrok.

cd /d "%~dp0"
start "FoodScanner Server" cmd /k python foodscan.py
"%~dp0ngrok.exe" http 5000

pause