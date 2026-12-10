@echo off
setlocal EnableExtensions
title StudyShelf - Academic Notes Generator
chcp 65001 >nul
cd /d "%~dp0"
set "EXIT_CODE=0"

if not exist "create-project.sh" (
  echo.
  echo [ERROR] create-project.sh was not found.
  echo Keep create-project.bat inside the Test-Script folder.
  goto :finish
)

set "BASH_EXE="
if exist "%ProgramFiles%\Git\bin\bash.exe" set "BASH_EXE=%ProgramFiles%\Git\bin\bash.exe"
if not defined BASH_EXE if exist "%ProgramFiles(x86)%\Git\bin\bash.exe" set "BASH_EXE=%ProgramFiles(x86)%\Git\bin\bash.exe"
if not defined BASH_EXE if exist "%LocalAppData%\Programs\Git\bin\bash.exe" set "BASH_EXE=%LocalAppData%\Programs\Git\bin\bash.exe"
if not defined BASH_EXE if exist "%USERPROFILE%\scoop\apps\git\current\bin\bash.exe" set "BASH_EXE=%USERPROFILE%\scoop\apps\git\current\bin\bash.exe"

if not defined BASH_EXE (
  for /f "delims=" %%I in ('where git 2^>nul') do (
    if not defined BASH_EXE if exist "%%~dpI..\bin\bash.exe" set "BASH_EXE=%%~dpI..\bin\bash.exe"
  )
)

if not defined BASH_EXE (
  echo.
  echo [ERROR] Git Bash was not found.
  echo.
  echo Install Git for Windows from https://git-scm.com/downloads
  echo During installation, keep the default options, then run this file again.
  goto :finish
)

echo.
echo Starting the Academic Notes project generator...
echo.
"%BASH_EXE%" create-project.sh
set "EXIT_CODE=%ERRORLEVEL%"

if not "%EXIT_CODE%"=="0" (
  echo.
  echo The generator stopped with exit code %EXIT_CODE%.
  echo Read the message above, fix the issue, and run this file again.
)

:finish
echo.
pause
endlocal & exit /b %EXIT_CODE%
