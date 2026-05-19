from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv
import os

load_dotenv()

from app.database import engine, Base
from app.routers import auth, preferences, products, uploads

Base.metadata.create_all(bind=engine)

app = FastAPI(title="패션 추천 서비스 API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(preferences.router)
app.include_router(products.router)
app.include_router(uploads.router)


@app.get("/")
def root():
    return {"message": "패션 추천 서비스 API가 실행 중입니다"}


@app.on_event("startup")
async def seed_data():
    from app.database import SessionLocal
    from app.services.crawler_service import seed_demo_data
    db = SessionLocal()
    try:
        from app import models
        count = db.query(models.Product).count()
        if count == 0:
            added = await seed_demo_data(db)
            print(f"[시작] 데모 데이터 {added}개 추가됨")
    finally:
        db.close()
