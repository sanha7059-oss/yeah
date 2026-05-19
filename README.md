# StyleMatch - AI 패션 추천 플랫폼

Claude AI 기반 개인 맞춤 패션 추천 서비스입니다.

## 기능

- **AI 취향 분석**: Claude AI가 스타일 설명을 분석해 취향 프로필 생성
- **영수증 분석**: 구매 영수증 이미지 업로드 → AI 자동 파싱 및 취향 업데이트
- **멀티 플랫폼 크롤링**: 무신사, 지그재그, W컨셉, 29CM 상품 수집
- **개인 맞춤 추천**: 취향/브랜드/가격대 기반 추천 정렬
- **위시리스트**: 관심 상품 저장

## 실행 방법

### 1. 백엔드 설정

```bash
cd backend
cp .env.example .env
# .env 파일에 ANTHROPIC_API_KEY 입력

python -m venv venv
venv\Scripts\activate          # Windows
pip install -r requirements.txt
uvicorn main:app --reload
```

### 2. 프론트엔드 설정 (Node.js 필요)

```bash
cd frontend
npm install
npm run dev
```

### 또는 배치 파일 실행 (Windows)

- `start-backend.bat` 더블클릭
- `start-frontend.bat` 더블클릭

## 환경 설정

`backend/.env`:
```
SECRET_KEY=your-secret-key
ANTHROPIC_API_KEY=sk-ant-...   ← Anthropic Console에서 발급
DATABASE_URL=sqlite:///./fashion.db
```

## API 문서

백엔드 실행 후: http://localhost:8000/docs

## 기술 스택

| 영역 | 기술 |
|------|------|
| 백엔드 | FastAPI, SQLAlchemy, SQLite |
| AI | Claude claude-sonnet-4-6 (Anthropic) |
| 인증 | JWT (python-jose) |
| 크롤링 | httpx, BeautifulSoup4 |
| 프론트엔드 | React 18, Vite, Tailwind CSS |
| 상태관리 | TanStack Query, Context API |
