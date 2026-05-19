@echo off
echo StyleMatch 백엔드 시작...
cd /d "%~dp0backend"

if not exist ".env" (
    copy .env.example .env
    echo .env 파일이 생성되었습니다. ANTHROPIC_API_KEY를 설정해주세요.
)

if not exist "venv" (
    echo 가상환경 생성 중...
    python -m venv venv
)

call venv\Scripts\activate
pip install -r requirements.txt --quiet

echo.
echo ====================================
echo  백엔드 서버: http://localhost:8000
echo  API 문서:   http://localhost:8000/docs
echo ====================================
echo.
uvicorn main:app --reload --host 0.0.0.0 --port 8000
