@echo off
chcp 65001 >nul
cd /d "%~dp0"

rem 星钻圣诞树 · 手机访问一键启动（带断线自动重连）
rem 1) 起本地静态服务（0.0.0.0，同 WiFi 可用）
rem 2) 起 Cloudflare 快速隧道，拿一个 https 公网地址
rem 3) 隧道断了会自动重开；地址每次重开都会变，最新地址写进 手机地址.txt

set PORT=8932
set LOG=%~dp0logs\手机访问.log
if not exist "%~dp0logs" mkdir "%~dp0logs"

set NODE_EXE=
if exist "D:\nodejs\node.exe" set NODE_EXE=D:\nodejs\node.exe
if "%NODE_EXE%"=="" (
  where node >nul 2>nul
  if not errorlevel 1 set NODE_EXE=node
)
if "%NODE_EXE%"=="" (
  echo [x] 没找到 Node.js，先装 Node 18+：https://nodejs.org/
  pause
  exit /b 1
)

set CF=D:\aurabot-snowluma-memory\tmp\cloudflared.exe
if not exist "%CF%" (
  echo [x] 没找到 cloudflared.exe：%CF%
  pause
  exit /b 1
)

rem ---- 本地服务 ----
netstat -ano | findstr /C:"0.0.0.0:%PORT%" | findstr LISTENING >nul
if errorlevel 1 (
  echo [1/2] 启动本地服务 http://127.0.0.1:%PORT%
  start "星钻圣诞树-服务" /min "%NODE_EXE%" "%~dp0serve.mjs" %PORT%
  timeout /t 2 >nul
) else (
  echo [1/2] 本地服务已在运行
)

echo [2/2] 正在开公网隧道（断线会自动重连，Ctrl+C 退出）
:loop
"%CF%" tunnel --url http://127.0.0.1:%PORT% --no-autoupdate > "%LOG%" 2>&1 &
powershell -NoProfile -Command "$deadline=(Get-Date).AddSeconds(40); while((Get-Date) -lt $deadline){ $u=Select-String -Path '%LOG%' -Pattern 'https://[a-z0-9-]+\.trycloudflare\.com' -AllMatches -ErrorAction SilentlyContinue | ForEach-Object { $_.Matches.Value } | Select-Object -First 1; if($u){ $u | Set-Content -Encoding UTF8 '%~dp0手机地址.txt'; Write-Host ''; Write-Host '📱 手机打开：' $u -ForegroundColor Cyan; Write-Host ''; break }; Start-Sleep -Milliseconds 800 }"
start "" notepad "%~dp0手机地址.txt" >nul 2>&1
"%CF%" tunnel --url http://127.0.0.1:%PORT% --no-autoupdate
echo [!] 隧道断开了，5 秒后重连…
timeout /t 5 >nul
goto loop
