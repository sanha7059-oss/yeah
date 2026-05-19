from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    preference = relationship("UserPreference", back_populates="user", uselist=False)
    saved_products = relationship("SavedProduct", back_populates="user")
    purchase_histories = relationship("PurchaseHistory", back_populates="user")


class UserPreference(Base):
    __tablename__ = "user_preferences"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True)
    styles = Column(JSON, default=list)          # ["캐주얼", "스트릿", "미니멀"]
    brands = Column(JSON, default=list)          # ["나이키", "아디다스"]
    colors = Column(JSON, default=list)          # ["블랙", "화이트"]
    sizes = Column(JSON, default=dict)           # {"top": "M", "bottom": "28", "shoes": "270"}
    price_min = Column(Integer, default=0)
    price_max = Column(Integer, default=500000)
    genders = Column(String, default="unisex")   # male/female/unisex
    ai_style_summary = Column(Text, nullable=True)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    user = relationship("User", back_populates="preference")


class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    platform = Column(String, nullable=False)    # musinsa, zigzag, wconcept, 29cm
    external_id = Column(String, nullable=True)
    title = Column(String, nullable=False)
    brand = Column(String, nullable=True)
    price = Column(Integer, nullable=False)
    original_price = Column(Integer, nullable=True)
    discount_rate = Column(Float, default=0)
    image_url = Column(String, nullable=True)
    product_url = Column(String, nullable=False)
    category = Column(String, nullable=True)
    tags = Column(JSON, default=list)
    sizes_available = Column(JSON, default=list)
    is_available = Column(Boolean, default=True)
    crawled_at = Column(DateTime(timezone=True), server_default=func.now())

    saved_by = relationship("SavedProduct", back_populates="product")


class SavedProduct(Base):
    __tablename__ = "saved_products"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    product_id = Column(Integer, ForeignKey("products.id"))
    saved_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="saved_products")
    product = relationship("Product", back_populates="saved_by")


class PurchaseHistory(Base):
    __tablename__ = "purchase_histories"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    source = Column(String)                      # manual, receipt_upload, platform_api
    items = Column(JSON, default=list)
    ai_analysis = Column(Text, nullable=True)
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="purchase_histories")
