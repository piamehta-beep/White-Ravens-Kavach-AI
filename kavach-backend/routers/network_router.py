from fastapi import APIRouter
import sys
sys.path.append('..')
from services.supabase_service import SupabaseService
from utils.text_utils import mask_phone

router = APIRouter()
db = SupabaseService()

HARDCODED_DEMO_GRAPH = {
    "nodes": [
        {"id": "RL001", "label": "Ring Leader #1", "type": "ring_leader", "val": 20, "color": "#ef4444", "details": {"complaints": 47, "amount": "₹2.3 Cr", "status": "WANTED"}},
        {"id": "OP001", "label": "Operator A", "type": "operator", "val": 12, "color": "#f97316", "details": {"phone": "98XXXXXX12"}},
        {"id": "OP002", "label": "Operator B", "type": "operator", "val": 12, "color": "#f97316"},
        {"id": "MU001", "label": "Mule Account #1", "type": "mule", "val": 8, "color": "#eab308", "details": {"bank": "XXXX1234"}},
        {"id": "MU002", "label": "Mule Account #2", "type": "mule", "val": 8, "color": "#eab308"},
        {"id": "PH001", "label": "Phone Cluster A", "type": "phone", "val": 10, "color": "#22c55e", "details": {"numbers": 12, "spoofed": True}},
        {"id": "V001", "label": "Victim (Mumbai)", "type": "victim", "val": 5, "color": "#3b82f6", "details": {"loss": "₹2.5L"}},
        {"id": "V002", "label": "Victim (Pune)", "type": "victim", "val": 5, "color": "#3b82f6", "details": {"loss": "₹1.8L"}},
        {"id": "V003", "label": "Victim (Hyderabad)", "type": "victim", "val": 5, "color": "#3b82f6"},
        {"id": "V004", "label": "Victim (Delhi)", "type": "victim", "val": 5, "color": "#3b82f6"},
        {"id": "RL002", "label": "FICN Ring Head", "type": "ring_leader", "val": 18, "color": "#ef4444"},
        {"id": "OP003", "label": "Distributor A", "type": "operator", "val": 11, "color": "#f97316"},
        {"id": "OP004", "label": "Distributor B", "type": "operator", "val": 11, "color": "#f97316"},
        {"id": "V005", "label": "Bank Branch A", "type": "victim", "val": 5, "color": "#8b5cf6"},
        {"id": "RL003", "label": "KYC Ring Leader", "type": "ring_leader", "val": 15, "color": "#ef4444"},
        {"id": "OP005", "label": "KYC Caller", "type": "operator", "val": 10, "color": "#f97316"},
        {"id": "V006", "label": "Victim (Bangalore)", "type": "victim", "val": 5, "color": "#3b82f6"},
        {"id": "DEV001", "label": "Shared Device", "type": "device", "val": 14, "color": "#ffffff", "details": {"note": "RINGS 1 AND 3 LINKED"}},
    ],
    "links": [
        {"source": "RL001", "target": "OP001"},
        {"source": "RL001", "target": "OP002"},
        {"source": "OP001", "target": "PH001"},
        {"source": "OP002", "target": "PH001"},
        {"source": "OP001", "target": "MU001"},
        {"source": "OP002", "target": "MU002"},
        {"source": "PH001", "target": "V001"},
        {"source": "PH001", "target": "V002"},
        {"source": "PH001", "target": "V003"},
        {"source": "PH001", "target": "V004"},
        {"source": "RL002", "target": "OP003"},
        {"source": "RL002", "target": "OP004"},
        {"source": "OP003", "target": "V005"},
        {"source": "RL003", "target": "OP005"},
        {"source": "OP005", "target": "V006"},
        {"source": "RL001", "target": "DEV001"},
        {"source": "RL003", "target": "DEV001"},
    ],
}


@router.get("/graph")
def graph():
    try:
        complaints = db.get_complaints(limit=200)
    except Exception as e:
        print(f"[network_router.graph] db error: {e}")
        complaints = []

    if complaints and len(complaints) > 5:
        nodes = []
        links = []
        seen_phones = set()
        seen_cities = set()

        for c in complaints:
            phone = c.get("phone_number")
            city = c.get("city") or "Unknown"

            if phone and phone not in seen_phones:
                seen_phones.add(phone)
                nodes.append({
                    "id": f"PH_{phone}",
                    "label": mask_phone(phone),
                    "type": "operator",
                    "val": 10,
                    "color": "#f97316",
                    "details": {"phone": mask_phone(phone)},
                })

            if city not in seen_cities:
                seen_cities.add(city)
                nodes.append({
                    "id": f"CITY_{city}",
                    "label": city,
                    "type": "victim",
                    "val": 6,
                    "color": "#3b82f6",
                    "details": {"city": city},
                })

            if phone:
                links.append({
                    "source": f"PH_{phone}",
                    "target": f"CITY_{city}",
                })

        return {"nodes": nodes, "links": links}

    return HARDCODED_DEMO_GRAPH


@router.get("/statistics")
def statistics():
    return {
        "total_networks": 8,
        "active_rings": 3,
        "total_victims": 156,
        "amount_recovered": "₹45L",
    }
