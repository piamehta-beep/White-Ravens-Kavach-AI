import json
import google.generativeai as genai
from PIL import Image
from config import settings
from utils.text_utils import clean_gemini_json


class GeminiService:
    """Wrapper around Google Gemini 1.5 Flash for all AI analysis tasks."""

    def __init__(self):
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model = genai.GenerativeModel("gemini-flash-latest")
        print("Gemini AI initialized successfully")

    def analyze_scam_text(self, text: str, language: str = "en") -> dict:
        """Analyse a block of text/transcript for Indian fraud patterns."""
        prompt = f"""
You are an expert cybercrime analyst for India's law enforcement.
Analyze this text for digital fraud patterns.

TEXT: "{text}"

DETECT THESE INDIAN SCAM PATTERNS:
- Digital Arrest: CBI/ED/Income Tax/Customs/Police impersonation
- KYC Fraud: Fake bank KYC update requests
- Lottery Scam: Fake prize winnings requiring upfront payment
- Tech Support: Fake virus/computer problem calls
- Investment Fraud: Fake high-return schemes
- OTP Fraud: Requesting OTP from victims
- Job Fraud: Fake job offers requiring deposits

HIGH RISK SIGNALS:
- Government body names: CBI, ED, Enforcement Directorate, Income Tax
- Threat words: arrested, warrant, case filed, digital arrest
- Identity: Aadhaar linked to crime, PAN in fraud case
- Urgency: immediately, within 2 hours, last chance, or else
- Secrecy: do not tell family, keep secret, do not inform anyone
- Payment: transfer money, UPI, Bitcoin, gift card, pay fine

Respond ONLY with this JSON, no other text:
{{
    "risk_score": <integer 0-100>,
    "verdict": "<SCAM or SAFE or SUSPICIOUS>",
    "scam_type": "<specific type or null>",
    "confidence": <integer 0-100>,
    "indicators_found": ["<indicator1>", "<indicator2>"],
    "psychological_tactics": ["<tactic1>", "<tactic2>"],
    "recommended_action": "<specific action for victim>",
    "explanation": "<2-3 sentence plain English explanation>",
    "urgency_level": "<LOW or MEDIUM or HIGH or CRITICAL>"
}}
"""
        try:
            response = self.model.generate_content(prompt)
            cleaned = clean_gemini_json(response.text)
            return json.loads(cleaned)
        except Exception as e:
            print(f"[GeminiService.analyze_scam_text] error: {e}")
            return {
                "risk_score": 50,
                "verdict": "SUSPICIOUS",
                "scam_type": "Analysis unavailable",
                "confidence": 0,
                "indicators_found": ["Manual review recommended"],
                "psychological_tactics": [],
                "recommended_action": "Call helpline 1930 for assistance",
                "explanation": "Automated analysis failed. Please call 1930.",
                "urgency_level": "MEDIUM",
            }

    def analyze_currency_image(self, image: Image.Image) -> dict:
        """Analyse an Indian currency note photo for authenticity."""
        prompt = """
You are a currency authentication expert for the Reserve Bank of India.
Analyze this Indian currency note image for authenticity.

CHECK THESE SECURITY FEATURES:
1. Microprint: Tiny "RBI" text in security band
2. Security Thread: Embedded windowed thread with denomination
3. Serial Number: Two letters + 6-7 digits format
4. Gandhi Portrait: Clarity and watermark quality
5. Color Shift Ink: Denomination numeral color changes at angle
6. Intaglio Print: Raised printing texture
7. Geometric Patterns: Fine line background (hard to replicate)
8. Overall Print Sharpness: Quality of all printed elements

Note: Analyzing a photograph - some features like raised print
cannot be fully assessed from photo alone.

Respond ONLY with this JSON, no other text:
{
    "verdict": "<GENUINE or COUNTERFEIT or SUSPICIOUS or UNCLEAR>",
    "confidence": <integer 0-100>,
    "denomination": "<500 or 200 or 100 or 50 or 20 or 10 or unknown>",
    "features_checked": {
        "microprint": {"status": "<PASS or FAIL or UNCLEAR>", "confidence": <integer>, "observation": "<what you observed>"},
        "security_thread": {"status": "<PASS or FAIL or UNCLEAR>", "confidence": <integer>, "observation": "<what you observed>"},
        "serial_number": {"status": "<PASS or FAIL or UNCLEAR>", "confidence": <integer>, "observation": "<what you observed>"},
        "portrait": {"status": "<PASS or FAIL or UNCLEAR>", "confidence": <integer>, "observation": "<what you observed>"},
        "color_shift": {"status": "<PASS or FAIL or UNCLEAR>", "confidence": <integer>, "observation": "<what you observed>"},
        "print_quality": {"status": "<PASS or FAIL or UNCLEAR>", "confidence": <integer>, "observation": "<what you observed>"},
        "geometric_patterns": {"status": "<PASS or FAIL or UNCLEAR>", "confidence": <integer>, "observation": "<what you observed>"}
    },
    "suspicious_features": ["<anything suspicious>"],
    "recommendation": "<specific action to take>",
    "should_report_to_authorities": <true or false>,
    "analysis_notes": "<overall 2-3 sentence assessment>"
}
"""
        try:
            response = self.model.generate_content([prompt, image])
            cleaned = clean_gemini_json(response.text)
            return json.loads(cleaned)
        except Exception as e:
            print(f"[GeminiService.analyze_currency_image] error: {e}")
            return {
                "verdict": "UNCLEAR",
                "confidence": 0,
                "denomination": "unknown",
                "features_checked": {},
                "suspicious_features": ["Analysis failed"],
                "recommendation": "Visit nearest bank for physical verification",
                "should_report_to_authorities": False,
                "analysis_notes": "Automated analysis failed. Please visit your bank.",
            }

    def citizen_shield_response(self, message: str, language: str = "en") -> dict:
        """Give a friendly, multilingual fraud assessment for a citizen."""
        language_map = {
            "en": "English",
            "hi": "Hindi (simple, not formal)",
            "ta": "Tamil",
            "te": "Telugu",
            "kn": "Kannada",
            "ml": "Malayalam",
            "bn": "Bengali",
            "mr": "Marathi",
        }
        lang_name = language_map.get(language, "English")

        prompt = f"""
You are KAVACH, a friendly AI protecting Indian citizens from fraud.
A citizen needs your help assessing a suspicious situation.

CITIZEN MESSAGE: "{message}"

RESPOND IN: {lang_name}
Use simple words. Be reassuring but honest.

FACTS TO KNOW:
- CBI/Police NEVER arrest people via phone or video call
- Government officers NEVER ask for money to clear cases
- Real banks NEVER ask for OTP over phone
- Lottery winnings NEVER require upfront payment
- Tech support companies NEVER call you first

Respond ONLY with this JSON:
{{
    "risk_level": "<HIGH or MEDIUM or LOW>",
    "is_scam": <true or false>,
    "scam_type": "<type or null>",
    "response_message": "<your response in {lang_name}>",
    "immediate_actions": ["<action1>", "<action2>", "<action3>"],
    "what_not_to_do": ["<dont1>", "<dont2>"],
    "helpline": "1930",
    "report_url": "cybercrime.gov.in",
    "reassurance": "<calming message in {lang_name}>"
}}
"""
        try:
            response = self.model.generate_content(prompt)
            cleaned = clean_gemini_json(response.text)
            return json.loads(cleaned)
        except Exception as e:
            print(f"[GeminiService.citizen_shield_response] error: {e}")
            return {
                "risk_level": "MEDIUM",
                "is_scam": False,
                "scam_type": None,
                "response_message": (
                    "We could not fully analyze your message right now. "
                    "Please stay calm and call the cybercrime helpline 1930 "
                    "if you feel pressured to pay money or share OTP."
                ),
                "immediate_actions": [
                    "Do not transfer any money",
                    "Do not share OTP or bank details",
                    "Call 1930 for help",
                ],
                "what_not_to_do": [
                    "Do not panic or act in a hurry",
                    "Do not keep this secret from family",
                ],
                "helpline": "1930",
                "report_url": "cybercrime.gov.in",
                "reassurance": "You are safe. Real officials never threaten you over a call.",
            }
