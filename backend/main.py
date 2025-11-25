from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import holdings, news, chat, auth

app = FastAPI(title="KiteXAi API", version="1.0.0")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all for dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(auth.router, prefix="/api")
app.include_router(holdings.router, prefix="/api")
app.include_router(news.router, prefix="/api")
app.include_router(chat.router, prefix="/api")

from fastapi.responses import RedirectResponse
from services.kite_service import kite_service

@app.get("/")
async def root(request_token: str = None, status: str = None):
    if request_token:
        try:
            kite_service.generate_session(request_token)
            # Redirect back to the frontend dashboard
            return RedirectResponse(url="http://localhost:5173")
        except Exception as e:
            return {"status": "error", "message": str(e)}
            
    return {"message": "KiteXAi Backend is running"}
