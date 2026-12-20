# Super Commuter ✈️🏨

> Super commuting is hard and exhausting — hoping this project helps super commuters in similar situations better plan their weekly commute to work.

**Super Commuter** is a multi-week flight & budget stay planner built for people who regularly commute between cities (e.g., LAX ↔ Bay Area). Instead of manually searching week by week across multiple airports and airlines, configure your commuting rules once and review weeks of options in one place.

---

## Why Super Commuter?

Traditional flight search engines are designed for one-off vacations—not recurring weekly work commutes:
- Searching 8–12 weeks ahead one trip at a time is tedious.
- Mixing and matching **different airlines** for outbound vs. return is often cheaper and fits work schedules better, yet sometimes a **round-trip ticket** still beats two one-ways.
- Commuters often have flexible airport choices on both ends (e.g., `LAX / BUR / SNA` ↔ `SFO / SJC / OAK`) and strict departure time windows.
- Pairing each trip with an affordable nearby hotel or motel shouldn't require re-entering dates and locations every week.

---

## Core Features

### 1. Commute Search Configuration
Configure your recurring commute once:
- **Planning Horizon**: Next `X` weeks (default: **10 weeks**)
- **Outbound Days**: Multi-select checkboxes (`Sun` – `Sat`)
- **Return Days**: Multi-select checkboxes (`Sun` – `Sat`)
- **Departure Time Windows**:
  - Outbound departure time range (e.g., `06:00 – 09:30`)
  - Return departure time range (e.g., `17:00 – 21:00`)
- **Multi-Airport Support**:
  - Multiple origin airports (e.g., `LAX`, `BUR`, `SNA`)
  - Multiple destination airports (e.g., `SFO`, `SJC`, `OAK`)
- **Nonstop Only**: Toggle to restrict results to direct flights only

### 2. Interactive Week-by-Week Flight Picker
Review and build your schedule week by week with a clean split-pane layout:

```text
┌────────────────────────────────────────────────────────────────────────────┐
│  Week 1 of 10  |  Outbound: Mon, Jan 11   <--->   Return: Wed, Jan 13      │
├─────────────────────────────────────┬──────────────────────────────────────┤  ┌───┐
│  OUTBOUND (LAX/BUR -> SFO/SJC)      │  RETURN (SFO/SJC -> LAX/BUR)         │  │   │
│                                     │                                      │  │ → │
│  [•] Top 1: Alaska  07:10 -> 08:30  │  [•] Top 1: United  18:20 -> 19:45   │  │   │
│      LAX -> SFO  | Nonstop | $79    │      SFO -> LAX  | Nonstop | $84     │  │ N │
│                                     │                                      │  │ e │
│  [ ] Top 2: SW      07:45 -> 09:05  │  [ ] Top 2: SW      19:00 -> 20:20   │  │ x │
│      LAX -> SJC  | Nonstop | $89    │      SJC -> LAX  | Nonstop | $89     │  │ t │
│                                     │                                      │  │   │
│  [ ] Top 3: United  08:15 -> 09:40  │  [ ] Top 3: Delta   19:30 -> 20:55   │  │ W │
│      LAX -> SFO  | Nonstop | $95    │      SFO -> LAX  | Nonstop | $92     │  │ k │
├─────────────────────────────────────┴──────────────────────────────────────┤  └───┘
│  💡 Round-Trip Deal: Alaska LAX <-> SFO (Mon–Wed) — $148 total (saves $15) │
│  🏨 Budget Stays near SFO (Jan 11 – Jan 13, 2 nights):                     │
│     [Google Hotels]  [Booking.com]  [Priceline]                            │
└────────────────────────────────────────────────────────────────────────────┘
```

- **Top Header**: Clearly displays which outbound/return day & date combination you are viewing (with quick switches when multiple days are checked, e.g., `Mon–Wed` vs. `Tue–Thu`).
- **Left Pane (Outbound) & Right Pane (Return)**: Shows the **Top 3** matching flight options on each side so you can freely pick and mix airlines.
- **Smart Round-Trip Detection**: Automatically checks if a same-airline round-trip fare is cheaper than the selected one-way pair, and surfaces it as a highlighted option.
- **Right-Side Navigation Arrow (`→`)**: Click the arrow on the right edge of the page to jump smoothly to the next week (and `←` for the previous week).

### 3. Budget Hotel / Motel Quick Links
- Automatically generates pre-filled search links (dates, arrival airport area, sorted by lowest price) for nearby motels and budget hotels matching each week's selected stay.

---

## Planned Architecture

1. **Query Engine (Backend / Script)**
   - Splits multi-week searches into deduplicated **one-way queries** per selected day & airport group to minimize API calls.
   - Runs targeted **round-trip price checks** to detect cheaper same-airline round-trip fares.
   - Ranks flights by price and schedule fit, returning the **Top 3** options per leg.
2. **Stay Link Generator**
   - Maps destination airports (`SFO`, `SJC`, `OAK`, etc.) to nearby budget hotel zones and builds date-aware deep links.
3. **Web Dashboard (Frontend)**
   - Interactive search panel for commute preferences.
   - Split-pane weekly view with `←` / `→` week navigation and multi-week total cost summary.

---

## Roadmap

- [ ] Project scaffold & data schema for commute preferences and weekly flight results
- [ ] Flight data provider integration (one-way + round-trip comparison)
- [ ] Weekly split-pane UI (Top 3 outbound/return, round-trip badge, next-week arrow)
- [ ] Airport-aware budget hotel / motel deep links
- [ ] Multi-week summary & export (CSV / Calendar / booking checklist)
- [ ] Scheduled price tracking & price-drop alerts

---

## License

This project is licensed under the [GNU General Public License v3.0](LICENSE).
