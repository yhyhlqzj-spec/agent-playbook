@echo off
rem 收尾 / 自检：重建看板 + 自检 + 列清单。改完手册双击这个。
chcp 65001 >nul
cd /d "%~dp0"
node skills\agent-playbook\scripts\finish.mjs
echo.
pause
