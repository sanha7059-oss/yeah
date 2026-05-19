import anthropic
import os
import base64
import json
from typing import Optional

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY", ""))


async def analyze_style_from_text(description: str) -> str:
    message = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1024,
        system="당신은 패션 스타일 전문가입니다. 사용자의 패션 취향을 분석하고 간결하게 요약해주세요.",
        messages=[
            {
                "role": "user",
                "content": f"다음 패션 취향 설명을 분석하고 스타일 요약을 2-3문장으로 작성해주세요:\n\n{description}"
            }
        ]
    )
    return message.content[0].text


async def analyze_purchase_receipt(image_path: str) -> dict:
    with open(image_path, "rb") as f:
        image_data = base64.b64encode(f.read()).decode("utf-8")

    ext = image_path.split(".")[-1].lower()
    media_type = {"jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png", "webp": "image/webp"}.get(ext, "image/jpeg")

    message = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=2048,
        system="당신은 패션 구매 영수증 분석 전문가입니다. 영수증에서 의류 구매 정보를 추출하고 JSON으로 반환해주세요.",
        messages=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "image",
                        "source": {"type": "base64", "media_type": media_type, "data": image_data}
                    },
                    {
                        "type": "text",
                        "text": """이 영수증에서 의류 구매 정보를 추출하여 다음 JSON 형식으로 반환해주세요:
{
  "items": [
    {"name": "상품명", "brand": "브랜드", "price": 가격(숫자), "category": "카테고리", "date": "구매일"}
  ],
  "summary": "구매 패턴 요약 (2-3문장)",
  "style_tags": ["스타일태그1", "스타일태그2"]
}
의류가 아닌 항목은 제외하세요. JSON만 반환하세요."""
                    }
                ]
            }
        ]
    )

    try:
        text = message.content[0].text
        start = text.find("{")
        end = text.rfind("}") + 1
        return json.loads(text[start:end])
    except Exception:
        return {"items": [], "summary": "분석 실패", "style_tags": []}


async def analyze_purchase_history(items: list) -> str:
    items_text = "\n".join([
        f"- {item.get('name', '')} ({item.get('brand', '브랜드 미상')}) - {item.get('price', 0):,}원"
        for item in items[:50]
    ])

    message = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1024,
        system="당신은 패션 스타일 분석 전문가입니다.",
        messages=[
            {
                "role": "user",
                "content": f"다음 구매 내역을 분석하여 패션 취향과 스타일 패턴을 3-4문장으로 요약해주세요:\n\n{items_text}"
            }
        ]
    )
    return message.content[0].text


async def extract_preferences_from_history(items: list) -> dict:
    items_text = "\n".join([
        f"- {item.get('name', '')} ({item.get('brand', '')})"
        for item in items[:100]
    ])

    message = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=1024,
        system="당신은 패션 데이터 분석가입니다. 구매 내역에서 취향 데이터를 추출해 JSON으로 반환하세요.",
        messages=[
            {
                "role": "user",
                "content": f"""다음 구매 내역에서 패션 취향을 추출해 JSON으로 반환하세요:
{items_text}

반환 형식:
{{
  "styles": ["캐주얼", "스트릿"],
  "brands": ["나이키", "아디다스"],
  "summary": "취향 요약"
}}
JSON만 반환하세요."""
            }
        ]
    )

    try:
        text = message.content[0].text
        start = text.find("{")
        end = text.rfind("}") + 1
        return json.loads(text[start:end])
    except Exception:
        return {}


async def generate_recommendation_comment(user_style: str, product_count: int) -> str:
    message = client.messages.create(
        model="claude-sonnet-4-6",
        max_tokens=256,
        messages=[
            {
                "role": "user",
                "content": f"패션 취향: {user_style}\n{product_count}개의 상품을 추천했습니다. 친근하고 전문적인 한 문장의 추천 멘트를 작성해주세요."
            }
        ]
    )
    return message.content[0].text
