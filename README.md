# CityNova — AI-Powered Smart City Civic Intelligence Platform

CityNova is a zero-cost, locally executable MVP platform that solves fragmented civic complaint management. Built for the 24-hour Matrix Hackathon.

---

## Key Features

1. **Multimodal AI Issue Extraction (Google Gemini Free Tier)**: Detects multiple civic issues (potholes, garbage accumulation, broken streetlights, water leakage, drainage problems, exposed electrical wires) from a single photo.
2. **Local Demo Fallback**: Automatic, zero-crash fallback to local CV/NLP when `GEMINI_API_KEY` is absent, invalid, or rate-limited. UI explicitly labels `"Gemini AI Analysis"` vs `"Local Demo Fallback"`.
3. **AI Authenticity Screening**: Perceptual image hashing (`imagehash`), byte comparison, & metadata verification returning `Genuine`, `Suspicious`, or `Duplicate`.
4. **Duplicate Complaint Grouping**: Haversine distance thresholding (~50m radius) associating duplicate complaints with a single master ticket.
5. **Transparent Priority & Department Routing**: Rule engine explaining *why* a priority (Emergency, High, Standard) was assigned and routing tickets to Public Works, Sanitation, Electrical, Water, or Drainage.
6. **Municipal Triage Dashboard**: AI Priority Queue, Leaflet.js + OpenStreetMap interactive map, priority & department filters, ticket lifecycle management.
7. **Visual Repair Proof Verification**: Structural image comparison between BEFORE and AFTER repair photos.
8. **City Intelligence Digital Twin**: Infrastructure health score gauge, ward-level complaint counts, and department workload charts.

---

## Tech Stack

* **Frontend**: React 18, Vite, Tailwind CSS, Leaflet.js, OpenStreetMap, Recharts, Lucide Icons
* **Backend**: Python 3.10+, FastAPI, Uvicorn, SQLAlchemy, Pydantic
* **AI & CV**: Google Gemini API Free Tier (`gemini-1.5-flash`), Pillow, OpenCV, `imagehash`
* **Database**: SQLite (`civix.db`)

---

## Local Setup Instructions (VS Code on Windows)

### 1. Environment Configuration
Copy `.env.example` to `.env` inside the `backend/` folder (or set standard environment variables):
```env
GEMINI_API_KEY=your_gemini_api_key_here  # Optional: Free tier from https://aistudio.google.com/app/apikey
PORT=8000
HOST=127.0.0.1
DATABASE_URL=sqlite:///./civix.db
```

### 2. Launch Backend Server
```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python seed_data.py
uvicorn main:app --reload --port 8000
```
Backend API will run at `http://127.0.0.1:8000` (Swagger docs at `http://127.0.0.1:8000/docs`).

### 3. Launch Frontend Web App
Open a new terminal window:
```powershell
cd frontend
npm install
npm run dev
```
Frontend will run at `http://localhost:3000`.

---

## Hackathon Demo Sequence (15 Steps)

1. Open Citizen Portal (`http://localhost:3000`).
2. Click **Report Issue** and upload a street photo.
3. Observe location GPS auto-detection.
4. Click **Run Multimodal AI Analysis**.
5. Observe **Multi-Issue Detection** (e.g. Pothole + Garbage + Exposed Wires).
6. Inspect the explicit **"Gemini AI Analysis"** badge (or **"Local Demo Fallback"** if key is omitted).
7. Review **Authenticity Check** badge and **Severity Justification** ("Emergency priority assigned due to exposed live wires...").
8. Click **Confirm & Submit Complaint**.
9. Open **Municipal Operations Dashboard** (`/municipal`).
10. Filter by **Emergency Priority** in the AI Priority Queue.
11. View complaint markers on the Leaflet.js map.
12. Click **Inspect** on a ticket and advance status to **In Progress**.
13. Upload an **AFTER Repair Photo**.
14. Run **Visual Repair Verification** and observe match score score & status update to **Resolved**.
15. Navigate to **City Intelligence** (`/intelligence`) to showcase the Infrastructure Health Index, Ward Breakdown, and Department Workload charts!
