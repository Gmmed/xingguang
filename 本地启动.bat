@echo off
chcp 65001 >nul
cd /d "%~dp0"

rem 星钻圣诞树 · 本地一键启动（不依赖 Python，用 Node 起静态服务器）
set PORT=8932

set NODE_EXE=
if exist "D:\nodejs\node.exe" set NODE_EXE=D:\nodejs\node.exe
if exist "D:\nodejs24\node.exe" if "%NODE_EXE%"=="" set NODE_EXE=D:\nodejs24\node.exe
if "%NODE_EXE%"=="" (
  where node >nul 2>nul
  if not errorlevel 1 set NODE_EXE=node
)
if "%NODE_EXE%"=="" (
  echo [x] 没找到 Node.js。装一个 Node 18+ 就能跑：https://nodejs.org/
  echo     或者用 Python 的方式： python -m http.server %PORT%
  pause
  exit /b 1
)

rem 端口已被占用就直接开浏览器，不重复起服务
netstat -ano | findstr /C:"127.0.0.1:%PORT%" | findstr LISTENING >nul
if not errorlevel 1 (
  echo ✨ 服务已经在跑：http://127.0.0.1:%PORT%/
  start "" "http://127.0.0.1:%PORT%/"
  exit /b 0
)

echo ✨ 正在点亮星钻圣诞树：http://127.0.0.1:%PORT%/
start "" "http://127.0.0.1:%PORT%/"
"%NODE_EXE%" "%~dp0serve.mjs" %PORT%
