from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import sys
sys.path.append('..')
from services.gemini_service import GeminiService
from services.supabase_service import SupabaseService
from utils.text_utils import generate_case_id, clean_phone_number

router = APIRouter()
gemini = GeminiService()
db = SupabaseService()


class CitizenShieldRequest(BaseModel):
    message: str
    language: str = "en"
    phone_number: Optional[str] = None


@router.post("/shield")
def citizen_shield(request: CitizenShieldRequest):
    if not request.message or not request.message.strip():
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    result = gemini.citizen_shield_response(request.message, request.language)
    result["success"] = True

    try:
        if result.get("is_scam") and request.phone_number:
            db.insert_complaint({
                "case_id": generate_case_id("CI"),
                "phone_number": clean_phone_number(request.phone_number),
                "description": request.message,
                "city": "Unknown",
                "fraud_type": result.get("scam_type") or "other",
                "amount_at_risk": 0,
                "status": "pending",
                "ai_verdict": "SCAM",
            })
    except Exception as e:
        print(f"[citizen_router.shield] complaint save failed: {e}")

    return result


@router.get("/helplines")
def helplines():
    return {
        "cybercrime_helpline": "1930",
        "police": "100",
        "women_helpline": "1091",
        "child_helpline": "1098",
        "report_online": "cybercrime.gov.in",
        "mha_portal": "mha.gov.in",
        "kavach_note": "Save 1930 in your contacts right now",
    }
