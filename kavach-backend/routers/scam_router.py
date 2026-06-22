from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
import sys
sys.path.append('..')
from services.gemini_service import GeminiService
from services.supabase_service import SupabaseService
from utils.text_utils import generate_case_id, clean_phone_number

router = APIRouter()
gemini = GeminiService()
db = SupabaseService()


class ScamAnalysisRequest(BaseModel):
    text: str
    language: str = "en"
    source: str = "manual"


class PhoneCheckRequest(BaseModel):
    phone_number: str


@router.post("/analyze")
def analyze_scam(request: ScamAnalysisRequest):
    if not request.text or not request.text.strip():
        raise HTTPException(status_code=400, detail="Text cannot be empty")

    result = gemini.analyze_scam_text(request.text, request.language)

    case_id = generate_case_id("XX")
    result["case_id"] = case_id
    result["timestamp"] = datetime.now().isoformat()
    result["success"] = True

    try:
        if result.get("risk_score", 0) > 70 and result.get("verdict") == "SCAM":
            db.insert_alert({
                "alert_type": "scam_detected",
                "severity": "HIGH" if result.get("risk_score", 0) > 85 else "MEDIUM",
                "title": f"Scam Detected: {result.get('scam_type', 'Unknown')}",
                "description": result.get("explanation", ""),
                "city": "Unknown",
                "amount_at_risk": 0,
            })
    except Exception as e:
        print(f"[scam_router.analyze] alert save failed: {e}")

    return result


@router.post("/check-phone")
def check_phone(request: PhoneCheckRequest):
    phone = clean_phone_number(request.phone_number)
    info = db.check_phone_complaints(phone)

    count = info.get("count", 0)
    if count == 0:
        risk_level = "LOW"
    elif count < 3:
        risk_level = "MEDIUM"
    else:
        risk_level = "HIGH"

    return {
        "success": True,
        "phone_number": phone,
        "complaint_count": count,
        "is_flagged": count > 0,
        "risk_level": risk_level,
        "fraud_types": info.get("fraud_types", []),
        "last_reported": info.get("last_reported"),
    }


@router.get("/statistics")
def statistics():
    complaints = db.get_complaints(limit=1000)
    today_str = datetime.now().strftime("%Y-%m-%d")

    total_today = 0
    scam_count = 0
    type_counter = {}

    for c in complaints:
        created = (c.get("created_at") or "")[:10]
        if created == today_str:
            total_today += 1
        if (c.get("ai_verdict") or "").upper() == "SCAM":
            scam_count += 1
        ftype = c.get("fraud_type") or "other"
        type_counter[ftype] = type_counter.get(ftype, 0) + 1

    most_common_type = None
    if type_counter:
        most_common_type = max(type_counter, key=type_counter.get)

    return {
        "success": True,
        "total_complaints": len(complaints),
        "total_today": total_today,
        "scam_count": scam_count,
        "most_common_type": most_common_type,
        "by_type": type_counter,
    }
