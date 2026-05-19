from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models, schemas
from ..auth import get_current_user
from ..services.claude_service import analyze_style_from_text

router = APIRouter(prefix="/api/preferences", tags=["preferences"])


@router.get("/", response_model=schemas.PreferenceOut)
def get_preferences(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    pref = db.query(models.UserPreference).filter(
        models.UserPreference.user_id == current_user.id
    ).first()
    if not pref:
        pref = models.UserPreference(user_id=current_user.id)
        db.add(pref)
        db.commit()
        db.refresh(pref)
    return pref


@router.put("/", response_model=schemas.PreferenceOut)
def update_preferences(
    pref_data: schemas.PreferenceCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    pref = db.query(models.UserPreference).filter(
        models.UserPreference.user_id == current_user.id
    ).first()
    if not pref:
        pref = models.UserPreference(user_id=current_user.id)
        db.add(pref)

    for key, value in pref_data.model_dump().items():
        setattr(pref, key, value)

    db.commit()
    db.refresh(pref)
    return pref


@router.post("/analyze-style")
async def analyze_style(
    request: schemas.StyleAnalysisRequest,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    summary = await analyze_style_from_text(request.description)

    pref = db.query(models.UserPreference).filter(
        models.UserPreference.user_id == current_user.id
    ).first()
    if pref:
        pref.ai_style_summary = summary
        db.commit()

    return {"summary": summary}
