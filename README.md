# Super Commuter ✈️🏨

> Super commuting is hard and exhausting — hoping this project helps super commuters in similar situations better plan their weekly commute to work.

**Super Commuter** is an open-source, multi-week flight & budget stay planner built for people who regularly commute between cities (e.g., LAX ↔ Bay Area, NYC ↔ Boston, Austin ↔ Bay Area). Powered by **SerpApi (Google Flights API)**, it lets you configure your commuting rules once, compare weeks of one-way flight combinations side by side, jump straight to airline booking pages, and find affordable nearby motels/hotels near your office.

🌐 **Live Web App**: **https://super-commuter-tickets.vercel.app/**

---

## Quick Ways to Use Super Commuter

### Option 1: Use the Live Web App Directly (Fastest — No Setup)
1. Get a free **SerpApi** key at https://serpapi.com/users/sign_up (no credit card required for the free tier).
2. Open **https://super-commuter-tickets.vercel.app/**.
3. Paste your SerpApi key into the **SerpApi Key** field at the bottom of the search panel (stored **only in your browser's `localStorage`** — never logged or saved on the server).
4. Choose your origin/destination airports, date range, outbound/return days, RTO days, and click **Search**.

### Option 2: Deploy Your Own Private Instance on Vercel (Free, 1-Click)
Prefer to run your own completely private instance under your own Vercel account?

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fdacheng0413%2Fsuper-commuter)

1. Sign in to [Vercel](https://vercel.com) with GitHub (free Hobby plan).
2. Import `dacheng0413/super-commuter` (or click the button above).
   - Keep **Root Directory** as `./`.
   - If Vercel detects multiple applications and selects `Services`, switch **Application Preset** to **`Other`** so it uses `vercel.json`.
3. Click **Deploy**.
4. *(Optional)* Set `SERPAPI_API_KEY` in Vercel **Project Settings → Environment Variables** if you don't want to enter it in the UI.

### Option 3: Run Locally (Full Control)
See [Local Development](#local-development) below.

---

## Detailed Features

### 1. Commute Search Configuration
- **City-to-Airport Autocomplete Chips**: Type a city name (English or Chinese, e.g., `LA`, `Los Angeles`, `洛杉矶`, `Bay Area`, `湾区`, `NYC`) or any 3-letter IATA code (`LAX`, `BUR`, `SFO`, `SJC`, `OAK`) to add multiple origin and destination airports. Each airport renders as a removable pill (`×`).
- **Dual-Month Date Range Picker**: Click once to pick the start date, then click directly in the same calendar to pick the end date with live range highlighting. Automatically calculates how many weeks your range spans.
- **Outbound & Return Weekday Multi-Select**: Independently select which days of the week (`Sun` – `Sat`) you can fly out and fly back.
- **RTO Days Filter**: Lock in exact trip durations (`Any`, `2d (1n)`, `3d (2n)`, `4d (3n)`, `5d (4n)`). For example, selecting **`3d (2n)`** with Outbound `Mon, Tue` and Return `Wed, Thu` keeps only **`Mon → Wed`** and **`Tue → Thu`**, automatically filtering out `Tue → Wed` (too short) and `Mon → Thu` (extra hotel night).
- **Departure Time Windows**: Set preferred departure time ranges for both outbound and return legs.
- **Nonstop Only & Exclude Basic Economy**:
  - **Nonstop only**: Restricts results to direct flights.
  - **Exclude Basic Economy**: Passes `travel_class=1` and `exclude_basic=true` to SerpApi Google Flights to filter out Basic Economy fares.
- **Bilingual UI (`EN` / `中文`)**: Instant pure-English / pure-Chinese toggle in the top-right corner.

### 2. Interactive Multi-Week Flight Picker
- **All-Weeks Overview Bar**: Placed directly above the flight results, displaying each week by its Monday date (e.g., `Week of Mar 1`, `Week of Mar 8`) along with your selected weekly flight total and grand total across all weeks. Click any week pill (or use keyboard `←` / `→` arrows) to jump between weeks.
- **Instant Airline Filter**: Automatically lists all airlines found across your search (`Alaska`, `Delta`, `Southwest`, `United`, `American`, `Frontier`, etc.) right below the weeks bar. Filter across all weeks instantaneously with **zero extra API calls**.
- **Split-Pane Outbound / Return Comparison**:
  - Left pane shows **all matching Outbound flights**, right pane shows **all matching Return flights** (sorted by price, with 12-hour AM/PM times, flight duration, and nonstop badges).
  - Freely mix and match different airlines between outbound and return.
- **Direct Airline Booking Buttons**:
  - Every flight card includes a prominent **Book on \<Airline\>** button pre-filled with your route and date on the carrier's site (**Alaska**, **Southwest**, **United**, **American**, **JetBlue**, **Frontier**, **Spirit**; **Delta** routes via Google Flights handoff to avoid Delta SPA session errors).
  - **Smart Same-Airline Round-Trip Button**: Whenever your selected outbound and return flights are on the **same airline**, a **`Book Round Trip (<Airline>)`** button automatically appears under the weekly total so you can book both legs together on that airline's round-trip page.
- **Multi-Work-City Budget Stays / Motels**:
  - Add one or more **Work Cities** as removable chips (e.g., `Mountain View, CA`, `Sunnyvale, CA`) and set a **Max / Night ($)** budget.
  - Automatically generates pre-filled lowest-price search links for **Google Hotels**, **Booking.com**, and **Priceline** matched to each week's exact check-in/check-out dates — updating live with zero extra API calls.

### 3. Quota-Friendly Caching & Chunked Requests
- **1-Week Chunked Fetching**: Multi-week searches automatically split into weekly requests with live progress (`Searching 2/6...`) to stay fast and avoid serverless timeouts.
- **24-Hour Caching**: Results are cached in your browser's `localStorage` (24h) as well as backend SQLite (`CACHE_TTL_HOURS=24`), so tweaking filters, switching weeks, or re-checking the same dates uses **0 additional SerpApi quota**.

---

## Project Structure

```text
super-commuter/
├── api/
│   └── index.py                  # Vercel Python Serverless entrypoint
├── backend/
│   ├── app/
│   │   ├── main.py               # FastAPI app (/api/health, /api/search, /api/cache/clear)
│   │   ├── models.py             # Pydantic request & response schemas
│   │   ├── cache.py              # SQLite cache (local disk or /tmp on Vercel)
│   │   ├── providers/
│   │   │   └── serpapi_flights.py # Async SerpApi Google Flights client
│   │   └── services/
│   │       ├── commute_planner.py # Multi-week date & flight filtering engine
│   │       ├── airline_links.py   # Direct carrier one-way deep links
│   │       └── hotel_links.py     # Airport-aware budget stay deep links
│   ├── .env.example              # Local environment variable template
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.tsx               # Main weekly picker & overview dashboard
│   │   ├── i18n.ts               # Pure English / Chinese translations
│   │   ├── searchClient.ts       # Chunked weekly fetcher + browser 24h cache
│   │   ├── airlineLinks.ts       # Same-airline round-trip deep links
│   │   ├── hotelLinks.ts         # Dynamic work-city + max-price hotel links
│   │   └── components/
│   │       ├── SearchForm.tsx
│   │       ├── AirportTagInput.tsx
│   │       ├── CityTagInput.tsx
│   │       ├── DateRangePicker.tsx
│   │       └── FlightCard.tsx
│   └── package.json
├── requirements.txt              # Root Python dependencies for Vercel
└── vercel.json                   # Vercel build & API routing config
```

---

## Local Development

### Prerequisites
- Python 3.9+
- Node.js 18+
- A **SerpApi** API key (https://serpapi.com)

### 1. Start the Backend (FastAPI)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# Configure your local SerpApi key (backend/.env is gitignored and never committed)
cp .env.example .env
# Edit backend/.env and set: SERPAPI_API_KEY=your_real_key_here

uvicorn app.main:app --reload --port 8000
```

### 2. Start the Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

---

## Security & Privacy

- **Never commit `backend/.env`** or your personal `SERPAPI_API_KEY` to GitHub (`.gitignore` already excludes `.env`, `backend/.env`, and `*.db`).
- On the hosted web app (https://super-commuter-tickets.vercel.app/), your SerpApi key is saved **only in your browser's `localStorage`** and sent over HTTPS solely to proxy your Google Flights request to SerpApi — it is **never stored or logged** on the server.
- For maximum peace of mind, you can always self-host locally or click **Deploy with Vercel** to run your own private copy in under a minute.

---

## Roadmap

- [x] FastAPI backend powered by SerpApi (Google Flights) with SQLite & browser caching
- [x] Dual-month date range picker, RTO days filter & Exclude Basic Economy
- [x] City-to-airport autocomplete chips & multi-work-city chips
- [x] Split-pane weekly flight picker (`Week of <Monday>` overview, instant airline filter, 12-hour AM/PM times)
- [x] Direct airline booking buttons (one-way + same-airline round-trip) & budget hotel/motel links
- [x] Pure English / Chinese (`EN` / `中文`) UI toggle
- [x] One-click Vercel deployment
- [ ] Export selected multi-week itinerary (CSV / Calendar / booking checklist)
- [ ] Scheduled price tracking & price-drop alerts

---

## License

This project is licensed under the [GNU General Public License v3.0](LICENSE).
