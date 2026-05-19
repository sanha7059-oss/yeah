from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime


class UserCreate(BaseModel):
    email: EmailStr
    username: str
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    email: str
    username: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserOut


class PreferenceCreate(BaseModel):
    styles: List[str] = []
    brands: List[str] = []
    colors: List[str] = []
    sizes: Dict[str, str] = {}
    price_min: int = 0
    price_max: int = 500000
    genders: str = "unisex"


class PreferenceOut(PreferenceCreate):
    id: int
    user_id: int
    ai_style_summary: Optional[str]
    updated_at: datetime

    class Config:
        from_attributes = True


class ProductOut(BaseModel):
    id: int
    platform: str
    title: str
    brand: Optional[str]
    price: int
    original_price: Optional[int]
    discount_rate: float
    image_url: Optional[str]
    product_url: str
    category: Optional[str]
    tags: List[str]
    sizes_available: List[str]
    is_available: bool

    class Config:
        from_attributes = True


class RecommendationResponse(BaseModel):
    products: List[ProductOut]
    total: int
    ai_comment: Optional[str]


class PurchaseItem(BaseModel):
    name: str
    brand: Optional[str]
    price: Optional[int]
    category: Optional[str]
    date: Optional[str]


class PurchaseHistoryCreate(BaseModel):
    source: str = "manual"
    items: List[PurchaseItem]


class PurchaseHistoryOut(BaseModel):
    id: int
    source: str
    items: List[Dict]
    ai_analysis: Optional[str]
    uploaded_at: datetime

    class Config:
        from_attributes = True


class StyleAnalysisRequest(BaseModel):
    description: str


class CrawlRequest(BaseModel):
    platforms: List[str] = ["musinsa", "zigzag"]
    keywords: List[str] = []
    max_items: int = 50
