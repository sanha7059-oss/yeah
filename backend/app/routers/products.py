from fastapi import APIRouter, Depends, Query, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from ..database import get_db
from .. import models, schemas
from ..auth import get_current_user
from ..services.recommendation_service import get_recommendations_for_user
from ..services.crawler_service import crawl_platforms

router = APIRouter(prefix="/api/products", tags=["products"])


@router.get("/recommendations", response_model=schemas.RecommendationResponse)
async def get_recommendations(
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    platform: Optional[str] = None,
    category: Optional[str] = None,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    result = await get_recommendations_for_user(
        user=current_user, db=db,
        limit=limit, offset=offset,
        platform=platform, category=category
    )
    return result


@router.get("/search")
async def search_products(
    q: str = Query(..., min_length=1),
    platform: Optional[str] = None,
    min_price: int = Query(0, ge=0),
    max_price: int = Query(1000000, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    query = db.query(models.Product).filter(
        models.Product.title.contains(q),
        models.Product.price >= min_price,
        models.Product.price <= max_price,
        models.Product.is_available == True,
    )
    if platform:
        query = query.filter(models.Product.platform == platform)

    total = query.count()
    products = query.order_by(models.Product.crawled_at.desc()).limit(limit).all()
    return {"products": products, "total": total}


@router.post("/crawl")
async def trigger_crawl(
    crawl_req: schemas.CrawlRequest,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not crawl_req.keywords:
        pref = db.query(models.UserPreference).filter(
            models.UserPreference.user_id == current_user.id
        ).first()
        if pref:
            crawl_req.keywords = pref.styles + pref.brands

    count = await crawl_platforms(
        platforms=crawl_req.platforms,
        keywords=crawl_req.keywords,
        max_items=crawl_req.max_items,
        db=db
    )
    return {"message": f"{count}개의 상품을 수집했습니다", "count": count}


@router.post("/{product_id}/save")
def save_product(
    product_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="상품을 찾을 수 없습니다")

    existing = db.query(models.SavedProduct).filter(
        models.SavedProduct.user_id == current_user.id,
        models.SavedProduct.product_id == product_id
    ).first()

    if existing:
        db.delete(existing)
        db.commit()
        return {"saved": False, "message": "저장 취소"}

    saved = models.SavedProduct(user_id=current_user.id, product_id=product_id)
    db.add(saved)
    db.commit()
    return {"saved": True, "message": "저장됨"}


@router.get("/saved", response_model=List[schemas.ProductOut])
def get_saved_products(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    saved = db.query(models.SavedProduct).filter(
        models.SavedProduct.user_id == current_user.id
    ).all()
    return [s.product for s in saved]
