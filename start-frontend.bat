@echo off
echo StyleMatch 프론트엔드 시작...
cd /d "%~dp0frontend"

if not exist "node_modules" (
    echo 패키지 설치 중...
    npm install
)

echo.
echo ====================================
echo  프론트엔드: http://localhost:5173
echo ====================================
echo.
npm run dev
