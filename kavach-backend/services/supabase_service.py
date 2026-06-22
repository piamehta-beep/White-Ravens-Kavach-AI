import requests
from collections import Counter
from config import settings


class SupabaseService:
    """Thin wrapper over the Supabase REST API (PostgREST).

    Uses the `requests` library directly rather than the supabase-py SDK
    so the dependency footprint stays small and behaviour is explicit.
    """

    def __init__(self):
        self.url = settings.SUPABASE_URL
        self.key = settings.SUPABASE_KEY
        self.headers = {
            "apikey": self.key,
            "Authorization": f"Bearer {self.key}",
            "Content-Type": "application/json",
            "Prefer": "return=representation",
        }

    # ------------------------------------------------------------------
    # Complaints
    # ------------------------------------------------------------------
    def insert_complaint(self, data: dict) -> dict:
        try:
            resp = requests.post(
                f"{self.url}/rest/v1/complaints",
                json=data,
                headers=self.headers,
                timeout=15,
            )
            rows = resp.json()
            if isinstance(rows, list) and rows:
                return rows[0]
            return {}
        except Exception as e:
            print(f"[SupabaseService.insert_complaint] error: {e}")
            return {}

    def get_complaints(self, limit: int = 50, city: str = None,
                       fraud_type: str = None) -> list:
        try:
            url = (
                f"{self.url}/rest/v1/complaints"
                f"?select=*&order=created_at.desc&limit={limit}"
            )
            if city:
                url += f"&city=eq.{city}"
            if fraud_type:
                url += f"&fraud_type=eq.{fraud_type}"

            resp = requests.get(url, headers=self.headers, timeout=15)
            data = resp.json()
            return data if isinstance(data, list) else []
        except Exception as e:
            print(f"[SupabaseService.get_complaints] error: {e}")
            return []

    # ------------------------------------------------------------------
    # Alerts
    # ------------------------------------------------------------------
    def insert_alert(self, data: dict) -> dict:
        try:
            resp = requests.post(
                f"{self.url}/rest/v1/alerts",
                json=data,
                headers=self.headers,
                timeout=15,
            )
            rows = resp.json()
            if isinstance(rows, list) and rows:
                return rows[0]
            return {}
        except Exception as e:
            print(f"[SupabaseService.insert_alert] error: {e}")
            return {}

    def get_alerts(self, limit: int = 20, severity: str = None) -> list:
        try:
            url = (
                f"{self.url}/rest/v1/alerts"
                f"?select=*&order=created_at.desc&limit={limit}"
            )
            if severity:
                url += f"&severity=eq.{severity}"

            resp = requests.get(url, headers=self.headers, timeout=15)
            data = resp.json()
            return data if isinstance(data, list) else []
        except Exception as e:
            print(f"[SupabaseService.get_alerts] error: {e}")
            return []

    def get_unread_count(self) -> int:
        try:
            headers = dict(self.headers)
            headers["Prefer"] = "count=exact"
            url = (
                f"{self.url}/rest/v1/alerts"
                f"?select=id&is_read=eq.false"
            )
            resp = requests.get(url, headers=headers, timeout=15)
            content_range = resp.headers.get("content-range", "")
            # Format is like "0-19/42" -> total after the slash
            if "/" in content_range:
                total = content_range.split("/")[-1]
                if total.isdigit():
                    return int(total)
            data = resp.json()
            return len(data) if isinstance(data, list) else 0
        except Exception as e:
            print(f"[SupabaseService.get_unread_count] error: {e}")
            return 0

    def mark_alert_read(self, alert_id: int) -> bool:
        try:
            resp = requests.patch(
                f"{self.url}/rest/v1/alerts?id=eq.{alert_id}",
                json={"is_read": True},
                headers=self.headers,
                timeout=15,
            )
            return resp.status_code in (200, 204)
        except Exception as e:
            print(f"[SupabaseService.mark_alert_read] error: {e}")
            return False

    # ------------------------------------------------------------------
    # Currency detections
    # ------------------------------------------------------------------
    def insert_currency_detection(self, data: dict) -> dict:
        try:
            resp = requests.post(
                f"{self.url}/rest/v1/currency_detections",
                json=data,
                headers=self.headers,
                timeout=15,
            )
            rows = resp.json()
            if isinstance(rows, list) and rows:
                return rows[0]
            return {}
        except Exception as e:
            print(f"[SupabaseService.insert_currency_detection] error: {e}")
            return {}

    # ------------------------------------------------------------------
    # Aggregations (done in Python since PostgREST has no GROUP BY)
    # ------------------------------------------------------------------
    def get_complaints_by_city(self) -> list:
        try:
            resp = requests.get(
                f"{self.url}/rest/v1/complaints?select=city",
                headers=self.headers,
                timeout=15,
            )
            data = resp.json()
            if not isinstance(data, list):
                return []
            counts = Counter(
                (row.get("city") or "Unknown") for row in data
            )
            return [
                {"city": city, "count": count}
                for city, count in counts.most_common()
            ]
        except Exception as e:
            print(f"[SupabaseService.get_complaints_by_city] error: {e}")
            return []

    def get_complaints_by_type(self) -> list:
        try:
            resp = requests.get(
                f"{self.url}/rest/v1/complaints?select=fraud_type",
                headers=self.headers,
                timeout=15,
            )
            data = resp.json()
            if not isinstance(data, list):
                return []
            counts = Counter(
                (row.get("fraud_type") or "other") for row in data
            )
            return [
                {"fraud_type": ftype, "count": count}
                for ftype, count in counts.most_common()
            ]
        except Exception as e:
            print(f"[SupabaseService.get_complaints_by_type] error: {e}")
            return []

    def check_phone_complaints(self, phone: str) -> dict:
        try:
            url = (
                f"{self.url}/rest/v1/complaints"
                f"?select=fraud_type,created_at&phone_number=eq.{phone}"
                f"&order=created_at.desc"
            )
            resp = requests.get(url, headers=self.headers, timeout=15)
            data = resp.json()
            if not isinstance(data, list):
                data = []
            fraud_types = sorted({
                row.get("fraud_type") for row in data if row.get("fraud_type")
            })
            last_reported = data[0].get("created_at") if data else None
            return {
                "count": len(data),
                "fraud_types": list(fraud_types),
                "last_reported": last_reported,
            }
        except Exception as e:
            print(f"[SupabaseService.check_phone_complaints] error: {e}")
            return {"count": 0, "fraud_types": [], "last_reported": None}
