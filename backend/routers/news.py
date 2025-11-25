from fastapi import APIRouter, HTTPException
from services.news_service import news_service

router = APIRouter()

@router.get("/news/{symbol}")
async def get_news(symbol: str):
    try:
        articles = news_service.get_news(symbol)
        return {"status": "success", "data": articles}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
