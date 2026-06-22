import re
import random
from datetime import datetime


def clean_phone_number(phone: str) -> str:
    """Normalise an Indian phone number down to its 10 digit core.

    Removes +91, spaces, dashes, brackets and any other non-digit
    characters. If a leading country code (91) is present on an 11/12
    digit string it is stripped. Returns the cleaned string; handles
    None gracefully by returning an empty string.
    """
    if not phone:
        return ""

    digits = re.sub(r"\D", "", str(phone))

    # Strip a leading 0 (STD prefix) e.g. 09876543210
    if len(digits) == 11 and digits.startswith("0"):
        digits = digits[1:]

    # Strip leading 91 country code e.g. 919876543210
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]

    # Keep last 10 digits if still longer
    if len(digits) > 10:
        digits = digits[-10:]

    return digits


def mask_phone(phone: str) -> str:
    """Mask a phone number, revealing only the last 4 digits.

    Input:  9876543210  ->  Output: XXXXXX3210
    """
    cleaned = clean_phone_number(phone)
    if not cleaned:
        return "XXXXXXXXXX"

    if len(cleaned) <= 4:
        return cleaned

    masked = "X" * (len(cleaned) - 4) + cleaned[-4:]
    return masked


def generate_case_id(city: str = "XX") -> str:
    """Generate a unique-ish case id of the form KVCH-2026-MU-4821."""
    year = datetime.now().year
    city_code = (city or "XX").strip().upper()[:2]
    if len(city_code) < 2:
        city_code = (city_code + "XX")[:2]
    number = random.randint(1000, 9999)
    return f"KVCH-{year}-{city_code}-{number}"


def clean_gemini_json(text: str) -> str:
    """Strip markdown fences and surrounding prose from a Gemini reply.

    Gemini frequently wraps JSON in ```json ... ``` fences or adds
    explanatory text. This isolates the outermost JSON object so it can
    be passed safely to json.loads(). If no braces are found the input
    is returned stripped.
    """
    if not text:
        return ""

    cleaned = text.strip()

    # Remove markdown code fences
    cleaned = re.sub(r"```(?:json)?", "", cleaned, flags=re.IGNORECASE)
    cleaned = cleaned.replace("```", "").strip()

    # Isolate the JSON object between the first { and last }
    first = cleaned.find("{")
    last = cleaned.rfind("}")

    if first != -1 and last != -1 and last > first:
        return cleaned[first:last + 1].strip()

    return cleaned


def format_indian_amount(amount: float) -> str:
    """Format a number into the Indian numbering system with a label.

    250000   -> "₹2,50,000"
    1500000  -> "₹15,00,000 (15 Lakh)"
    10000000 -> "₹1,00,00,000 (1 Crore)"
    """
    try:
        amount = float(amount)
    except (TypeError, ValueError):
        return "₹0"

    is_negative = amount < 0
    amount = abs(amount)

    # Integer rendering with Indian grouping
    int_part = int(round(amount))
    s = str(int_part)

    if len(s) <= 3:
        grouped = s
    else:
        last3 = s[-3:]
        rest = s[:-3]
        # Group the rest in pairs from the right
        parts = []
        while len(rest) > 2:
            parts.insert(0, rest[-2:])
            rest = rest[:-2]
        if rest:
            parts.insert(0, rest)
        grouped = ",".join(parts) + "," + last3

    result = f"₹{grouped}"

    # Add a friendly suffix for lakhs / crores
    if int_part >= 10000000:
        crore = int_part / 10000000
        crore_str = f"{crore:.2f}".rstrip("0").rstrip(".")
        result += f" ({crore_str} Crore)"
    elif int_part >= 100000:
        lakh = int_part / 100000
        lakh_str = f"{lakh:.2f}".rstrip("0").rstrip(".")
        result += f" ({lakh_str} Lakh)"

    if is_negative:
        result = "-" + result

    return result


def extract_amount_from_text(text: str) -> float:
    """Best-effort extraction of a rupee amount from free text.

    Handles forms like "2 lakh", "2 lakhs", "₹2,00,000", "50 thousand",
    "Rs 45 crore". Returns the first matched amount as a float, or 0.0.
    """
    if not text:
        return 0.0

    lowered = text.lower()

    multipliers = [
        (r"(\d+(?:\.\d+)?)\s*crores?", 10000000),
        (r"(\d+(?:\.\d+)?)\s*cr\b", 10000000),
        (r"(\d+(?:\.\d+)?)\s*lakhs?", 100000),
        (r"(\d+(?:\.\d+)?)\s*lacs?", 100000),
        (r"(\d+(?:\.\d+)?)\s*thousand", 1000),
        (r"(\d+(?:\.\d+)?)\s*k\b", 1000),
    ]

    for pattern, mult in multipliers:
        match = re.search(pattern, lowered)
        if match:
            try:
                return float(match.group(1)) * mult
            except ValueError:
                continue

    # Plain rupee figures: ₹2,50,000 / Rs 250000 / 2,50,000
    money_match = re.search(
        r"(?:₹|rs\.?|inr)?\s*([\d,]+(?:\.\d+)?)", lowered
    )
    if money_match:
        raw = money_match.group(1).replace(",", "")
        try:
            value = float(raw)
            # Ignore trivially small matches that are likely not money
            if value >= 100:
                return value
        except ValueError:
            pass

    return 0.0
