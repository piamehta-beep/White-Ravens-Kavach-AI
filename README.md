# KAVACH AI — Digital Public Safety Platform

Defeating digital fraud, counterfeit currency, and scam networks in India.
Built for **ET AI Hackathon 2026 — Problem Statement 6**.

## Quick Start (10 minutes)

### Step 1: Get Free API Keys
1. **Gemini API Key**: https://aistudio.google.com → Get API Key (FREE)
2. **Supabase**: https://supabase.com → New Project → Settings → API (FREE)

### Step 2: Setup Backend
```bash
cd kavach-backend
python -m venv venv
source venv/bin/activate   # Mac/Linux
venv\Scripts\activate      # Windows
pip install -r requirements.txt
cp .env.example .env
# Edit .env with your real API keys
```

### Step 3: Setup Database
Go to **Supabase → SQL Editor** → paste and run `database_setup.sql`.

### Step 4: Run Backend
```bash
uvicorn main:app --reload --port 8000
# Test: http://localhost:8000/docs
```

### Step 5: Run Frontend
```bash
cd kavach-frontend
npm install
npm run dev
# Open: http://localhost:5173
```

> The frontend works even if the backend is offline — it transparently
> falls back to realistic demo data and shows an "AI Backend Offline" banner.

## Architecture
- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Backend**: FastAPI + Python
- **AI**: Google Gemini 1.5 Flash
- **Database**: Supabase (PostgreSQL via REST API)

## Modules
| Module | Route | Purpose |
| --- | --- | --- |
| Dashboard | `/dashboard` | Command center with KPIs, charts, cases |
| Scam Detector | `/scam-detector` | Real-time digital arrest scam analysis |
| Currency Check | `/currency-checker` | Counterfeit note detection from photo |
| Fraud Network | `/fraud-network` | Graph analysis of criminal rings |
| Crime Map | `/crime-map` | Geo-spatial hotspots and deployment |
| Citizen Shield | `/citizen-shield` | Multilingual citizen fraud protection |
| Alerts | `/alerts` | Real-time alert feed |

## API Endpoints
- `POST /api/scam/analyze` — Analyze text for scams
- `POST /api/scam/check-phone` — Check a phone number against complaints
- `POST /api/currency/check` — Check currency image
- `POST /api/citizen/shield` — Citizen fraud protection
- `POST /api/complaints/submit` — Submit complaint
- `GET  /api/alerts/` — Get alerts
- `GET  /api/network/graph` — Fraud network data

## Testing the Backend
```bash
python test_backend.py
```

## Helplines
- **1930** — National Cybercrime Helpline
- **cybercrime.gov.in** — Report online
- **100** — Police
