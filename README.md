# Super Commuter ✈️🏨

> Super commuting is hard and exhausting — hoping this project helps super commuters in similar situations better plan their weekly commute to work.

**Super Commuter** is a multi-week flight & budget stay planner built for people who regularly commute between cities (e.g., LAX ↔ Bay Area). Powered by **SerpApi (Google Flights API)**, it lets you configure your commuting rules once and review weeks of one-way flight combinations and nearby budget stays in one place.

---

## Core Features

### 1. Commute Search Configuration
- **Date Range (`From` – `To`)**: Pick any date range and automatically calculate how many weeks it spans.
- **Outbound & Return Days**: Multi-select checkboxes (`Sun` – `Sat`) for both directions.
- **RTO Days Filter**: Filter exact trip length (e.g., `3d (2n)` keeps `Mon → Wed` and `Tue → Thu` while excluding `Tue → Wed` or `Mon → Thu`).
- **Departure Time Windows**: Set preferred departure time ranges for outbound and return legs.
- **Multi-Airport Support**: Search multiple origin airports (e.g., `LAX, BUR, SNA`) and destination airports (e.g., `SFO, SJC, OAK`) simultaneously with city-to-airport autocomplete and removable chips.
- **Nonstop Only & Exclude Basic Economy**: Toggle direct flights only and exclude Basic Economy fares (`exclude_basic=true`).
- **Bilingual UI (`EN` / `中文`)**: Instant language toggle in the top-right corner.

### 2. Interactive Week-by-Week Flight Picker
- **All-Weeks Overview Bar**: Click any week pill (`Wk 1`, `Wk 2`, ...) right above the flight cards to switch weeks and track your total multi-week flight spend at a glance.
- **Split-Pane Layout**: Outbound flights on the left, Return flights on the right, showing **all matching flights** sorted by price so you can freely mix and match airlines.
- **Instant Airline Filter**: Filter by preferred carriers (e.g., `Alaska`, `Delta`, `Southwest`, `United`) across all weeks with zero extra API calls.
- **Direct Airline Booking Buttons**: Click **Book on \<Airline\>** (or **Book Round Trip** when both legs share the same airline) to jump straight to the carrier's website with your route and date pre-filled.
- **Budget Stays / Motels**: Add one or more **Work Cities** (e.g., `Mountain View, CA`, `Sunnyvale, CA`) and a **Max Price / Night** to generate pre-filled lowest-price search links (Google Hotels, Booking.com, Priceline) matched to each week's stay dates.

### 3. Local SQLite Caching
- Powered by **SerpApi (Google Flights)** with a built-in SQLite cache (`CACHE_TTL_HOURS=24`) so re-checking dates, tweaking time windows, or filtering airlines reuses cached results without spending extra SerpApi quota.

---

## Quick Start (Local Development)

### Prerequisites
- Python 3.9+
- Node.js 18+
- A **SerpApi** API key (get one at https://serpapi.com)

### 1. Backend (Python + FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Configure your own SerpApi key (backend/.env is gitignored and never committed)
cp .env.example .env
# Open backend/.env and set: SERPAPI_API_KEY=your_real_key_here

uvicorn app.main:app --reload --port 8000
```

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

> **Security Note**: Never commit `backend/.env` or your personal `SERPAPI_API_KEY` to GitHub. Each user sets their own key locally in `backend/.env`.

---

## Roadmap

- [x] FastAPI backend powered by SerpApi (Google Flights) with SQLite caching
- [x] Date-range multi-week planner with RTO days filter & Exclude Basic Economy
- [x] Split-pane weekly flight picker (all matching flights, instant airline filter, city-to-airport & multi-work-city chips)
- [x] Direct airline booking buttons (one-way + same-airline round-trip) & budget hotel / motel links
- [x] Pure English / Chinese (`EN` / `中文`) UI toggle
- [ ] Export selected multi-week itinerary (CSV / Calendar / booking checklist)
- [ ] Scheduled price tracking & price-drop alerts

---

## License

This project is licensed under the [GNU General Public License v3.0](LICENSE).
