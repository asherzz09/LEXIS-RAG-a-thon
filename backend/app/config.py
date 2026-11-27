import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR.parent / ".env")
load_dotenv(BASE_DIR / ".env")

DATA_DIR = BASE_DIR / "data"
ATTENDANCE_XLSX = DATA_DIR / "attendance-batch2026-2026-08-19.xlsx"
SYLLABUS_DIR = DATA_DIR / "syllabus"
CHROMA_DIR = BASE_DIR / "chroma_db"
DB_PATH = BASE_DIR / "campus_copilot.db"

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")
JWT_SECRET = os.getenv("JWT_SECRET", "bst-campus-copilot-dev-secret-2026")
