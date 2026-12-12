@echo off
rem Deletes downloaded video and audio files in the sibling videos folder.

set "folder=%~dp0videos"
if not exist "%folder%" exit /b 0
cd /d "%folder%"
for /F "delims=" %%i in ('dir /b') do (rmdir "%%i" /s/q || del "%%i" /s/q)

rem pause