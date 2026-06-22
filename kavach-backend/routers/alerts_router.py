from fastapi import APIRouter, Query
from pydantic import BaseModel
from typing import Optional
import sys
sys.path.append('..')
from services.supabase_service import SupabaseService

router = APIRouter()
db = SupabaseService()


class AlertCreate(BaseModel):
    alert_type: str
    severity: str = "MEDIUM"
    title: str
    description: str
    city: Optional[str] = None
    amount_at_risk: float = 0


@router.get("/")
def list_alerts(
    limit: int = Query(20),
    severity: Optional[str] = Query(None),
):
    return db.get_alerts(limit, severity)


@router.get("/count")
def unread_count():
    return {"count": db.get_unread_count()}


@router.put("/{alert_id}/read")
def mark_read(alert_id: int):
    success = db.mark_alert_read(alert_id)
    return {"success": success}


@router.post("/")
def create_alert(alert: AlertCreate):
    created = db.insert_alert({
        "alert_type": alert.alert_type,
        "severity": alert.severity,
        "title": alert.title,
        "description": alert.description,
        "city": alert.city or "Unknown",
        "amount_at_risk": alert.amount_at_risk,
    })
    return created
