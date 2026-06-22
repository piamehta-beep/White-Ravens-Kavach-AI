from fastapi import APIRouter, Query
from pydantic import BaseModel
from typing import Optional
import sys
sys.path.append('..')
from services.supabase_service import SupabaseService
from utils.text_utils import generate_case_id, mask_phone, clean_phone_number

router = APIRouter()
db = SupabaseService()


class ComplaintRequest(BaseModel):
    phone_number: str
    description: str
    location: str
    city: str
    fraud_type: str
    amount_at_risk: float = 0
    contact_method: str = "phone"


@router.post("/submit")
def submit_complaint(request: ComplaintRequest):
    case_id = generate_case_id(request.city)
    cleaned_phone = clean_phone_number(request.phone_number)

    db.insert_complaint({
        "case_id": case_id,
        "phone_number": cleaned_phone,
        "description": request.description,
        "location": request.location,
        "city": request.city,
        "fraud_type": request.fraud_type,
        "amount_at_risk": request.amount_at_risk,
        "contact_method": request.contact_method,
        "status": "pending",
        "ai_verdict": "PENDING",
    })

    return {
        "success": True,
        "case_id": case_id,
        "masked_phone": mask_phone(cleaned_phone),
        "message": "Complaint registered",
        "helpline": "1930",
    }


@router.get("/")
def list_complaints(
    limit: int = Query(50),
    city: Optional[str] = Query(None),
    fraud_type: Optional[str] = Query(None),
):
    return db.get_complaints(limit, city, fraud_type)


@router.get("/stats/by-city")
def stats_by_city():
    return db.get_complaints_by_city()


@router.get("/stats/by-type")
def stats_by_type():
    return db.get_complaints_by_type()
