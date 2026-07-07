@echo off
cd /d "%~dp0"
set FACTIFY_BACKEND_REQUIREMENTS=requirements.lstm.txt
set FACTIFY_BACKEND_VENV=venv-lstm
node scripts\dev.mjs
pause
