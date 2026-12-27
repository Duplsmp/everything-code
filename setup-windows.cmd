@echo off
chcp 65001 >nul
title Everything Code - Setup
cd /d "%~dp0"
echo.
echo  ==========================================
echo    Everything Code v4.4.0 - Setup
echo    Free - sponsored by www.Duplsmp.com
echo  ==========================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo  [!] Node.js 22.5+ is required. Opening nodejs.org ...
  start https://nodejs.org
  echo  Install Node.js, then run this setup again.
  pause
  exit /b 1
)
node install.mjs
if errorlevel 1 ( pause & exit /b 1 )
echo.
echo  Which AI tool do you use?
echo    1 = Claude (Code / Desktop)
echo    2 = Antigravity
echo    3 = VS Code
echo    4 = All of them
set /p CHOICE= Your choice [1-4]: 
set TARGET=claude
if "%CHOICE%"=="2" set TARGET=antigravity
if "%CHOICE%"=="3" set TARGET=vscode
if "%CHOICE%"=="4" set TARGET=all
echo.
set TRIES=0
:askws
set /a TRIES+=1
if %TRIES% GTR 5 (
  echo  [!] No valid folder was given. Run this file again when you have the path.
  pause
  exit /b 1
)
set "WS="
set /p "WS= Paste your project folder path: "
if not defined WS goto askws
set WS=%WS:"=%
if not exist "%WS%\" (
  echo  [!] Folder not found: "%WS%"
  goto askws
)
node install.mjs %TARGET% "%WS%"
if errorlevel 1 ( pause & exit /b 1 )
node --no-warnings dist\cli.js index "%WS%"
echo.
echo  Done! Restart Claude / Antigravity. Dashboard: npm run ui  then open http://localhost:4577
echo  Note: ec works only while its signature line stays enabled (see README).
pause
