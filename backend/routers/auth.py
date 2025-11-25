from fastapi import APIRouter, HTTPException, Request
from fastapi.responses import RedirectResponse
from services.kite_service import kite_service
import os

router = APIRouter()

@router.get("/login")
async def login():
    login_url = kite_service.get_login_url()
    if not login_url:
        raise HTTPException(status_code=500, detail="Kite Service not initialized or API Key missing")
    return {"login_url": login_url}

@router.get("/callback")
async def callback(request_token: str):
    try:
        data = kite_service.generate_session(request_token)
        # In a real app, you'd save this to a database or session
        # For this demo, we're keeping it in memory in the service instance
        # and printing it so the user can see it (or save to .env manually if they want persistence)
        print(f"Access Token Generated: {data['access_token']}")
        return {"status": "success", "message": "Authenticated successfully", "access_token": data["access_token"]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/status")
async def status():
    return {"connected": kite_service.access_token is not None and kite_service.access_token != ""}

@router.post("/logout")
async def logout():
    kite_service.access_token = None
    return {"status": "success", "message": "Logged out successfully"}
