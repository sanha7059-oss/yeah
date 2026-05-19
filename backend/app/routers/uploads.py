from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from typing import List
import aiofiles
import os
from ..database import get_db
from .. import models, schemas
from ..auth import get_current_user
from ..services.claude_service import analyze_purchase_receipt, analyze_purchase_history

router = APIRouter(prefix="/api/uploads", tags=["uploads"])

UPLOAD_DIR = os.path.join(os.path.dirname(__file__), "../../uploads")
os.makedirs(UPLOAD_DIR, exist_ok=True)


@router.post("/receipt")
async def upload_receipt(
    file: UploadFile = File(...),
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="이미지 파일만 업로드 가능합니다")

    file_path = os.path.join(UPLOAD_DIR, f"{current_user.id}_{file.filename}")
    async with aiofiles.open(file_path, "wb") as f:
        content = await file.read()
        await f.write(content)

    analysis = await analyze_purchase_receipt(file_path)

    history = models.PurchaseHistory(
        user_id=current_user.id,
        source="receipt_upload",
        items=analysis.get("items", []),
        ai_analysis=analysis.get("summary", ""),
    )
    db.add(history)
    db.commit()
    db.refresh(history)

    # 취향 업데이트
    await _update_preference_from_history(current_user, db)

    return {
        "message": "영수증 분석 완료",
        "items": analysis.get("items", []),
        "summary": analysis.get("summary", ""),
        "style_tags": analysis.get("style_tags", []),
    }


@router.post("/purchase-history", response_model=schemas.PurchaseHistoryOut)
async def add_purchase_history(
    data: schemas.PurchaseHistoryCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    items_dict = [item.model_dump() for item in data.items]
    analysis = await analyze_purchase_history(items_dict)

    history = models.PurchaseHistory(
        user_id=current_user.id,
        source=data.source,
        items=items_dict,
        ai_analysis=analysis,
    )
    db.add(history)
    db.commit()
    db.refresh(history)

    await _update_preference_from_history(current_user, db)
    return history


@router.get("/purchase-history", response_model=List[schemas.PurchaseHistoryOut])
def get_purchase_histories(
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(models.PurchaseHistory).filter(
        models.PurchaseHistory.user_id == current_user.id
    ).order_by(models.PurchaseHistory.uploaded_at.desc()).all()


async def _update_preference_from_history(user: models.User, db: Session):
    histories = db.query(models.PurchaseHistory).filter(
        models.PurchaseHistory.user_id == user.id
    ).all()

    all_items = []
    for h in histories:
        all_items.extend(h.items)

    if not all_items:
        return

    from ..services.claude_service import extract_preferences_from_history
    extracted = await extract_preferences_from_history(all_items)

    pref = db.query(models.UserPreference).filter(
        models.UserPreference.user_id == user.id
    ).first()
    if pref and extracted:
        if extracted.get("styles"):
            existing = set(pref.styles or [])
            existing.update(extracted["styles"])
            pref.styles = list(existing)
        if extracted.get("brands"):
            existing = set(pref.brands or [])
            existing.update(extracted["brands"])
            pref.brands = list(existing)
        if extracted.get("summary"):
            pref.ai_style_summary = extracted["summary"]
        db.commit()
