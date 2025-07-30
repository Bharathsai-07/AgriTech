@echo off
echo ========================================
echo   CultiKure Disease Detection Startup
echo ========================================
echo.

echo Starting ML Service...
start "CultiKure ML Service" cmd /k "cd ml-service && python app.py"

echo Waiting for ML service to initialize...
timeout /t 5 /nobreak > nul

echo Starting Next.js Development Server...
start "Next.js Development" cmd /k "npm run dev"

echo.
echo ========================================
echo Services are starting up...
echo.
echo ML Service: http://localhost:5000
echo Next.js App: http://localhost:3000
echo Disease Detection: http://localhost:3000/detect
echo.
echo Wait a few seconds for both services to fully start,
echo then navigate to the detect page to test image upload.
echo.
echo Press any key to close this window...
pause > nul