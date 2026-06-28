@echo off
echo ========================================
echo   Protein Analyzer AI - Startup
echo ========================================
echo.
echo Starting Backend Server...
start "Protein Analyzer Backend" /MIN cmd /c "cd /d %~dp0backend && C:\Users\annu0\AppData\Local\Python\pythoncore-3.14-64\python.exe -m uvicorn protein_analyzer:app --host 0.0.0.0 --port 8000"
timeout /t 3 /nobreak >nul
echo Backend running on http://localhost:8000
echo.
echo Starting Frontend Dev Server...
start "Protein Analyzer Frontend" /MIN cmd /c "cd /d %~dp0 && npm start"
echo Frontend running on http://localhost:3000
echo.
echo ========================================
echo   Open http://localhost:3000 in browser
echo ========================================
echo.
pause
