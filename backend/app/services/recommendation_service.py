from sqlalchemy.orm import Session
from typing import Optional
from .. import models, schemas
from .claude_service import generate_recommendation_comment


async def get_recommendations_for_user(
    user: models.User,
    db: Session,
    limit: int = 20,
    offset: int = 0,
    platform: Optional[str] = None,
    category: Optional[str] = None,
) -> schemas.RecommendationResponse:
    pref = db.query(models.UserPreference).filter(
        models.UserPreference.user_id == user.id
    ).first()

    query = db.query(models.Product).filter(models.Product.is_available == True)

    if platform:
        query = query.filter(models.Product.platform == platform)
    if category:
        query = query.filter(models.Product.category == category)

    if pref:
        if pref.price_min or pref.price_max:
            query = query.filter(
                models.Product.price >= (pref.price_min or 0),
                models.Product.price <= (pref.price_max or 9999999),
            )

    # 취향 기반 정렬: 브랜드 매칭, 태그 매칭 우선
    all_products = query.order_by(models.Product.discount_rate.desc()).all()

    if pref and (pref.styles or pref.brands):
        preferred_brands = set(b.lower() for b in (pref.brands or []))
        preferred_styles = set(s.lower() for s in (pref.styles or []))

        def score(p: models.Product) -> int:
            s = 0
            if p.brand and p.brand.lower() in preferred_brands:
                s += 10
            for tag in (p.tags or []):
                if tag.lower() in preferred_styles:
                    s += 3
            if p.discount_rate > 20:
                s += 2
            return s

        all_products.sort(key=score, reverse=True)

    total = len(all_products)
    products = all_products[offset: offset + limit]

    ai_comment = None
    if pref and pref.ai_style_summary and products:
        try:
            ai_comment = await generate_recommendation_comment(pref.ai_style_summary, len(products))
        except Exception:
            pass

    return schemas.RecommendationResponse(
        products=products,
        total=total,
        ai_comment=ai_comment,
    )
