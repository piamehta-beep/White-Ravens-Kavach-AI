import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    """Central configuration for the KAVACH AI backend.

    Reads values from the environment (.env) and validates that the
    critical keys are present. A single shared instance (`settings`) is
    created at the bottom of this module and imported everywhere else.
    """

    def __init__(self):
        self.GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
        self.SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
        self.SUPABASE_KEY: str = os.getenv("SUPABASE_KEY", "")
        self.ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
        self.ALLOWED_ORIGINS: list = [
            "http://localhost:5173",
            "http://localhost:5174",
            "http://localhost:5175",
            "http://127.0.0.1:5173",
            "http://127.0.0.1:5174",
            "http://127.0.0.1:5175",
            "http://localhost:3000",
        ]

        self._validate()

    def _validate(self):
        if not self.GEMINI_API_KEY:
            print("ERROR: GEMINI_API_KEY not found in .env file")
            print("Get your free key at: aistudio.google.com")

        if not self.SUPABASE_URL:
            print("ERROR: SUPABASE_URL not found in .env file")
            print("Create free database at: supabase.com")

        if not self.SUPABASE_KEY:
            print("ERROR: SUPABASE_KEY not found in .env file")
            print("Find it under: Supabase Project > Settings > API")


settings = Settings()
