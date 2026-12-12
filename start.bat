@echo off
title MyPDF - Local PDF Toolkit
echo.
echo ============================================
echo   MyPDF - Local PDF Toolkit
echo ============================================
echo.
echo Installing dependencies...
pip install -r requirements.txt -q
echo.
echo Starting server...
echo Open http://localhost:8000 in your browser
echo.
start http://localhost:8000
python app.py
pause
