"""
KAVACH AI — Backend smoke tests.

Run the backend first:
    cd kavach-backend && uvicorn main:app --reload --port 8000

Then run this script:
    python test_backend.py
"""

import requests

BASE_URL = "http://localhost:8000"

passed = 0
failed = 0


def report(name: str, ok: bool, detail: str = ""):
    global passed, failed
    if ok:
        passed += 1
        print(f"[PASS] {name} {('- ' + detail) if detail else ''}")
    else:
        failed += 1
        print(f"[FAIL] {name} - {detail}")


SCAM_TEXT = (
    "I am calling from CBI. Your Aadhaar is linked to a money laundering case. "
    "You are under digital arrest. Do not inform your family. Transfer Rs 2,50,000 "
    "via UPI within 2 hours or you will be arrested immediately."
)
SAFE_TEXT = "Hi, are we still meeting for chai at 5pm near the office today?"
SCAM_DESC = "Someone called saying they are CBI and I must pay money to avoid arrest."


def test_root():
    try:
        r = requests.get(f"{BASE_URL}/", timeout=10)
        data = r.json()
        report("GET /", data.get("status") == "operational", f"status={data.get('status')}")
    except Exception as e:
        report("GET /", False, str(e))


def test_health():
    try:
        r = requests.get(f"{BASE_URL}/health", timeout=10)
        data = r.json()
        ok = data.get("gemini") == "configured" and data.get("supabase") == "configured"
        report("GET /health", ok, f"gemini={data.get('gemini')} supabase={data.get('supabase')}")
    except Exception as e:
        report("GET /health", False, str(e))


def test_analyze_scam():
    try:
        r = requests.post(
            f"{BASE_URL}/api/scam/analyze",
            json={"text": SCAM_TEXT, "language": "en"},
            timeout=40,
        )
        data = r.json()
        report("POST /api/scam/analyze (scam)", data.get("verdict") == "SCAM",
               f"verdict={data.get('verdict')} score={data.get('risk_score')}")
    except Exception as e:
        report("POST /api/scam/analyze (scam)", False, str(e))


def test_analyze_safe():
    try:
        r = requests.post(
            f"{BASE_URL}/api/scam/analyze",
            json={"text": SAFE_TEXT, "language": "en"},
            timeout=40,
        )
        data = r.json()
        score = data.get("risk_score", 100)
        report("POST /api/scam/analyze (safe)", score < 50, f"score={score}")
    except Exception as e:
        report("POST /api/scam/analyze (safe)", False, str(e))


def test_citizen_shield():
    try:
        r = requests.post(
            f"{BASE_URL}/api/citizen/shield",
            json={"message": SCAM_DESC, "language": "en"},
            timeout=40,
        )
        data = r.json()
        report("POST /api/citizen/shield", data.get("is_scam") is True,
               f"is_scam={data.get('is_scam')}")
    except Exception as e:
        report("POST /api/citizen/shield", False, str(e))


def test_submit_complaint():
    try:
        r = requests.post(
            f"{BASE_URL}/api/complaints/submit",
            json={
                "phone_number": "9876543210",
                "description": "Test complaint from smoke test",
                "location": "Andheri",
                "city": "Mumbai",
                "fraud_type": "digital_arrest",
                "amount_at_risk": 50000,
            },
            timeout=20,
        )
        data = r.json()
        report("POST /api/complaints/submit", data.get("success") and bool(data.get("case_id")),
               f"case_id={data.get('case_id')}")
    except Exception as e:
        report("POST /api/complaints/submit", False, str(e))


def test_get_alerts():
    try:
        r = requests.get(f"{BASE_URL}/api/alerts/", timeout=20)
        data = r.json()
        report("GET /api/alerts/", isinstance(data, list), f"count={len(data) if isinstance(data, list) else 'n/a'}")
    except Exception as e:
        report("GET /api/alerts/", False, str(e))


def test_network_graph():
    try:
        r = requests.get(f"{BASE_URL}/api/network/graph", timeout=20)
        data = r.json()
        ok = "nodes" in data and "links" in data
        report("GET /api/network/graph", ok,
               f"nodes={len(data.get('nodes', []))} links={len(data.get('links', []))}")
    except Exception as e:
        report("GET /api/network/graph", False, str(e))


if __name__ == "__main__":
    print("=" * 50)
    print("KAVACH AI — Backend Smoke Tests")
    print("=" * 50)

    test_root()
    test_health()
    test_analyze_scam()
    test_analyze_safe()
    test_citizen_shield()
    test_submit_complaint()
    test_get_alerts()
    test_network_graph()

    print("=" * 50)
    print(f"SUMMARY: {passed} passed, {failed} failed")
    print("=" * 50)
