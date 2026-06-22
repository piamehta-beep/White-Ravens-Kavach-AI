from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from datetime import datetime
import google.generativeai as genai
from config import settings
from routers import (
    scam_router,
    currency_router,
    citizen_router,
    complaints_router,
    alerts_router,
    network_router,
)

app = FastAPI(
    title="KAVACH AI",
    description="Digital Public Safety Platform for India",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(scam_router.router, prefix="/api/scam", tags=["Scam Detection"])
app.include_router(currency_router.router, prefix="/api/currency", tags=["Currency Check"])
app.include_router(citizen_router.router, prefix="/api/citizen", tags=["Citizen Shield"])
app.include_router(complaints_router.router, prefix="/api/complaints", tags=["Complaints"])
app.include_router(alerts_router.router, prefix="/api/alerts", tags=["Alerts"])
app.include_router(network_router.router, prefix="/api/network", tags=["Fraud Network"])


@app.on_event("startup")
async def startup():
    genai.configure(api_key=settings.GEMINI_API_KEY)
    print("=" * 50)
    print("KAVACH AI Backend Started")
    print("API Docs: http://localhost:8000/docs")
    print("=" * 50)


@app.get("/")
def root():
    return {
        "platform": "KAVACH AI",
        "tagline": "Defeating Digital Fraud in India",
        "status": "operational",
        "version": "1.0.0",
        "docs": "/docs",
        "modules": [
            "Scam Detection",
            "Currency Check",
            "Citizen Shield",
            "Complaints",
            "Alerts",
            "Fraud Network",
        ],
    }


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "gemini": "configured" if settings.GEMINI_API_KEY else "missing",
        "supabase": "configured" if settings.SUPABASE_URL else "missing",
        "timestamp": datetime.now().isoformat(),
    }


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "error": str(exc),
            "detail": "Internal server error",
        },
    )
