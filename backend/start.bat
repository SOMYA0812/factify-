@echo off
echo Starting Factify Backend...
cd /d %~dp0
if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)
call venv\Scripts\activate
echo Installing dependencies...
pip install -r requirements.txt --quiet
echo.
echo Starting FastAPI server on http://localhost:8000
echo Swagger docs at http://localhost:8000/docs
echo.
python -m app.main
pause
