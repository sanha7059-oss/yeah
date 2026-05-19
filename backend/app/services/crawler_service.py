import httpx
import asyncio
import random
from bs4 import BeautifulSoup
from typing import List, Dict
from sqlalchemy.orm import Session
from .. import models

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept-Language": "ko-KR,ko;q=0.9",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
}

MOCK_PRODUCTS = {
    "musinsa": [
        {"title": "오버핏 화이트 티셔츠", "brand": "무신사 스탠다드", "price": 19900, "original_price": 29900,
         "category": "상의", "tags": ["오버핏", "베이직", "캐주얼"], "sizes_available": ["S", "M", "L", "XL"],
         "image_url": "https://picsum.photos/seed/musinsa1/400/500",
         "product_url": "https://www.musinsa.com/products/1"},
        {"title": "슬림 블랙 데님 팬츠", "brand": "리바이스", "price": 89000, "original_price": 129000,
         "category": "하의", "tags": ["슬림핏", "데님", "스트릿"], "sizes_available": ["28", "30", "32", "34"],
         "image_url": "https://picsum.photos/seed/musinsa2/400/500",
         "product_url": "https://www.musinsa.com/products/2"},
        {"title": "나이키 에어맥스 270", "brand": "나이키", "price": 169000, "original_price": 189000,
         "category": "신발", "tags": ["스니커즈", "운동화", "스트릿"], "sizes_available": ["250", "260", "270", "280"],
         "image_url": "https://picsum.photos/seed/musinsa3/400/500",
         "product_url": "https://www.musinsa.com/products/3"},
        {"title": "양털 플리스 자켓", "brand": "무신사 스탠다드", "price": 59000, "original_price": 79000,
         "category": "아우터", "tags": ["플리스", "따뜻함", "캐주얼"], "sizes_available": ["M", "L", "XL"],
         "image_url": "https://picsum.photos/seed/musinsa4/400/500",
         "product_url": "https://www.musinsa.com/products/4"},
        {"title": "그래픽 롱슬리브 티셔츠", "brand": "반스", "price": 45000, "original_price": 55000,
         "category": "상의", "tags": ["그래픽", "스트릿", "롱슬리브"], "sizes_available": ["S", "M", "L"],
         "image_url": "https://picsum.photos/seed/musinsa5/400/500",
         "product_url": "https://www.musinsa.com/products/5"},
        {"title": "카고 와이드 팬츠", "brand": "커버낫", "price": 79000, "original_price": 99000,
         "category": "하의", "tags": ["와이드", "카고", "스트릿"], "sizes_available": ["S", "M", "L"],
         "image_url": "https://picsum.photos/seed/musinsa6/400/500",
         "product_url": "https://www.musinsa.com/products/6"},
        {"title": "아디다스 삼바 OG", "brand": "아디다스", "price": 129000, "original_price": 149000,
         "category": "신발", "tags": ["스니커즈", "레트로", "캐주얼"], "sizes_available": ["250", "255", "260", "270", "275"],
         "image_url": "https://picsum.photos/seed/musinsa7/400/500",
         "product_url": "https://www.musinsa.com/products/7"},
        {"title": "코튼 버킷햇", "brand": "뉴에라", "price": 35000, "original_price": 45000,
         "category": "모자", "tags": ["버킷햇", "캐주얼", "여름"], "sizes_available": ["FREE"],
         "image_url": "https://picsum.photos/seed/musinsa8/400/500",
         "product_url": "https://www.musinsa.com/products/8"},
    ],
    "zigzag": [
        {"title": "플로럴 미디 원피스", "brand": "로맨틱크라운", "price": 89000, "original_price": 119000,
         "category": "원피스", "tags": ["플로럴", "미디", "페미닌"], "sizes_available": ["S", "M", "L"],
         "image_url": "https://picsum.photos/seed/zigzag1/400/500",
         "product_url": "https://zigzag.kr/products/1"},
        {"title": "린넨 와이드 슬랙스", "brand": "스타일난다", "price": 69000, "original_price": 89000,
         "category": "하의", "tags": ["린넨", "와이드", "미니멀"], "sizes_available": ["XS", "S", "M"],
         "image_url": "https://picsum.photos/seed/zigzag2/400/500",
         "product_url": "https://zigzag.kr/products/2"},
        {"title": "오버사이즈 데님 자켓", "brand": "GU", "price": 59000, "original_price": 79000,
         "category": "아우터", "tags": ["데님", "오버핏", "캐주얼"], "sizes_available": ["S", "M", "L"],
         "image_url": "https://picsum.photos/seed/zigzag3/400/500",
         "product_url": "https://zigzag.kr/products/3"},
        {"title": "크롭 니트 가디건", "brand": "온앤온", "price": 79000, "original_price": 99000,
         "category": "상의", "tags": ["니트", "크롭", "걸리시"], "sizes_available": ["FREE"],
         "image_url": "https://picsum.photos/seed/zigzag4/400/500",
         "product_url": "https://zigzag.kr/products/4"},
        {"title": "미니 레더 크로스백", "brand": "마뗑킴", "price": 129000, "original_price": 159000,
         "category": "가방", "tags": ["레더", "미니백", "시크"], "sizes_available": ["FREE"],
         "image_url": "https://picsum.photos/seed/zigzag5/400/500",
         "product_url": "https://zigzag.kr/products/5"},
        {"title": "청량 스트라이프 셔츠", "brand": "폴햄", "price": 49000, "original_price": 65000,
         "category": "상의", "tags": ["스트라이프", "셔츠", "캐주얼"], "sizes_available": ["S", "M", "L"],
         "image_url": "https://picsum.photos/seed/zigzag6/400/500",
         "product_url": "https://zigzag.kr/products/6"},
    ],
    "wconcept": [
        {"title": "미니멀 화이트 블레이저", "brand": "아더에러", "price": 289000, "original_price": 389000,
         "category": "아우터", "tags": ["미니멀", "블레이저", "오피스"], "sizes_available": ["1", "2", "3"],
         "image_url": "https://picsum.photos/seed/wconcept1/400/500",
         "product_url": "https://www.wconcept.co.kr/products/1"},
        {"title": "울 블렌드 롱코트", "brand": "더아이잗", "price": 459000, "original_price": 559000,
         "category": "아우터", "tags": ["코트", "울", "럭셔리"], "sizes_available": ["S", "M"],
         "image_url": "https://picsum.photos/seed/wconcept2/400/500",
         "product_url": "https://www.wconcept.co.kr/products/2"},
        {"title": "실크 슬립 드레스", "brand": "누아르케이", "price": 199000, "original_price": 259000,
         "category": "원피스", "tags": ["실크", "슬립드레스", "시크"], "sizes_available": ["XS", "S", "M"],
         "image_url": "https://picsum.photos/seed/wconcept3/400/500",
         "product_url": "https://www.wconcept.co.kr/products/3"},
        {"title": "투톤 니트 스웨터", "brand": "마르디메크르디", "price": 159000, "original_price": 199000,
         "category": "상의", "tags": ["니트", "투톤", "유니크"], "sizes_available": ["FREE"],
         "image_url": "https://picsum.photos/seed/wconcept4/400/500",
         "product_url": "https://www.wconcept.co.kr/products/4"},
    ],
    "29cm": [
        {"title": "뉴발란스 993 그레이", "brand": "뉴발란스", "price": 229000, "original_price": 259000,
         "category": "신발", "tags": ["스니커즈", "뉴발란스", "빈티지"], "sizes_available": ["255", "260", "265", "270", "275"],
         "image_url": "https://picsum.photos/seed/29cm1/400/500",
         "product_url": "https://product.29cm.co.kr/products/1"},
        {"title": "애플 워치 가죽 스트랩", "brand": "29CM", "price": 45000, "original_price": 59000,
         "category": "악세서리", "tags": ["애플워치", "가죽", "미니멀"], "sizes_available": ["38/40mm", "42/44mm"],
         "image_url": "https://picsum.photos/seed/29cm2/400/500",
         "product_url": "https://product.29cm.co.kr/products/2"},
        {"title": "레트로 와이드 청바지", "brand": "아크네스튜디오", "price": 489000, "original_price": 589000,
         "category": "하의", "tags": ["레트로", "와이드", "청바지", "럭셔리"], "sizes_available": ["24", "26", "28"],
         "image_url": "https://picsum.photos/seed/29cm3/400/500",
         "product_url": "https://product.29cm.co.kr/products/3"},
    ]
}


async def crawl_platforms(platforms: List[str], keywords: List[str], max_items: int, db: Session) -> int:
    count = 0
    for platform in platforms:
        if platform in MOCK_PRODUCTS:
            products = MOCK_PRODUCTS[platform]
            # 키워드 필터링
            if keywords:
                filtered = []
                for p in products:
                    for kw in keywords:
                        if (kw.lower() in p["title"].lower() or
                                kw.lower() in p.get("brand", "").lower() or
                                any(kw.lower() in tag.lower() for tag in p.get("tags", []))):
                            filtered.append(p)
                            break
                products = filtered if filtered else products

            for item in products[:max_items]:
                existing = db.query(models.Product).filter(
                    models.Product.platform == platform,
                    models.Product.title == item["title"]
                ).first()

                if not existing:
                    product = models.Product(
                        platform=platform,
                        title=item["title"],
                        brand=item.get("brand"),
                        price=item["price"],
                        original_price=item.get("original_price", item["price"]),
                        discount_rate=round((1 - item["price"] / item.get("original_price", item["price"])) * 100, 1)
                            if item.get("original_price") else 0,
                        image_url=item.get("image_url"),
                        product_url=item["product_url"],
                        category=item.get("category"),
                        tags=item.get("tags", []),
                        sizes_available=item.get("sizes_available", []),
                    )
                    db.add(product)
                    count += 1

        await asyncio.sleep(0.1)

    db.commit()
    return count


async def seed_demo_data(db: Session) -> int:
    return await crawl_platforms(
        platforms=list(MOCK_PRODUCTS.keys()),
        keywords=[],
        max_items=100,
        db=db
    )
