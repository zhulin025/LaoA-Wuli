@echo off
setlocal EnableExtensions DisableDelayedExpansion
chcp 65001 >nul
title LaoA-Wuli
pushd "%~dp0" || goto :path_error
echo 物理实验室 · 源码启动
echo.
if not exist "package.json" goto :incomplete
if not exist "package-lock.json" goto :incomplete
if not exist "src\main.js" goto :incomplete
node -e "process.exit(process.versions.node.split('.')[0] === '24' ? 0 : 1)" >nul 2>&1
if errorlevel 1 goto :need_node
where.exe npm.cmd >nul 2>&1
if errorlevel 1 goto :need_node

if not exist "node_modules\.bin\vite.cmd" goto :install
call npm.cmd ls --depth=0 --include=dev --offline >nul 2>&1
if not errorlevel 1 goto :launch

:install
echo 正在安装依赖，首次运行需要联网。请稍候……
call npm.cmd ci --include=dev --no-audit --no-fund
if errorlevel 1 goto :install_error

:launch
echo 正在启动物理实验室。请保留此窗口，关闭窗口即可停止服务。
echo 如果浏览器没有自动打开，请访问下方 Local 显示的网址。
call npm.cmd run dev -- --open
if errorlevel 1 goto :server_error
popd
exit /b 0

:need_node
echo 请安装 Node.js 24 和随附的 npm，安装后重新双击本文件。
echo https://nodejs.org/zh-cn/download
goto :help

:incomplete
echo 源码不完整。请先将整个 ZIP 全部解压，再双击一键启动。
goto :help

:install_error
echo 依赖安装失败。请检查网络和文件夹写入权限，稍后重试。
goto :help

:server_error
echo 服务启动失败，请查看上方的报错信息。
goto :help

:path_error
echo 无法打开项目文件夹，请先解压到本地磁盘。
goto :download

:help
popd
:download
echo.
echo 只想使用课件？下载免安装版，解压后双击物理实验室.html。
echo https://github.com/zhulin025/LaoA-Wuli/releases/latest/download/LaoA-Wuli-Windows.zip
pause
exit /b 1
