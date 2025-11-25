from fastapi import APIRouter, HTTPException
from services.kite_service import kite_service

router = APIRouter()

@router.get("/holdings")
async def get_holdings():
    try:
        holdings = kite_service.get_holdings()
        return {"status": "success", "data": holdings}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
@router.get("/mutual-funds")
async def get_mutual_funds():
    try:
        mfs = kite_service.get_mutual_funds()
        return {"status": "success", "data": mfs}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
