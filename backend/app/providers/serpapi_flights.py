import hashlib
from typing import Dict, List, Optional
from urllib.parse import quote_plus

import httpx

from app.cache import FlightCache
from app.models import FlightOption
from app.services.airline_links import build_airline_booking_url


SERPAPI_ENDPOINT = "https://serpapi.com/search.json"


def _extract_hhmm(time_str: str) -> str:
    """Extract 'HH:MM' from SerpApi timestamps like '2026-01-12 07:15'."""
    if not time_str:
        return "00:00"
    parts = time_str.strip().split(" ")
    if len(parts) >= 2 and ":" in parts[-1]:
        return parts[-1][:5]
    if ":" in time_str:
        return time_str[:5]
    return "00:00"


def _google_flights_url(
    origin: str,
    destination: str,
    outbound_date: str,
    return_date: Optional[str] = None,
) -> str:
    if return_date:
        q = f"Flights to {destination} from {origin} on {outbound_date} through {return_date}"
    else:
        q = f"Flights to {destination} from {origin} on {outbound_date} one way"
    return f"https://www.google.com/travel/flights?q={quote_plus(q)}"


class SerpApiFlightsProvider:
    """Async Google Flights client powered by SerpApi with local SQLite caching."""

    def __init__(self, api_key: str, cache: FlightCache):
        self.api_key = api_key
        self.cache = cache
        self.cached_queries = 0
        self.live_queries = 0

    async def _fetch(self, client: httpx.AsyncClient, params: Dict[str, str]) -> dict:
        cache_key_params = {k: v for k, v in params.items() if k != "api_key"}
        cached = self.cache.get(cache_key_params)
        if cached is not None:
            self.cached_queries += 1
            return cached

        full_params = dict(params)
        full_params["api_key"] = self.api_key
        resp = await client.get(SERPAPI_ENDPOINT, params=full_params, timeout=30.0)
        resp.raise_for_status()
        data = resp.json()
        if "error" in data:
            raise RuntimeError(f"SerpApi error: {data['error']}")

        self.cache.set(cache_key_params, data)
        self.live_queries += 1
        return data

    async def search_one_way(
        self,
        client: httpx.AsyncClient,
        origins: List[str],
        destinations: List[str],
        date: str,
        nonstop_only: bool,
        exclude_basic: bool = False,
    ) -> List[FlightOption]:
        params = {
            "engine": "google_flights",
            "departure_id": ",".join(origins),
            "arrival_id": ",".join(destinations),
            "outbound_date": date,
            "type": "2",  # One-way
            "currency": "USD",
            "hl": "en",
            "gl": "us",
            "sort_by": "2",  # Price
        }
        if nonstop_only:
            params["stops"] = "1"
        if exclude_basic:
            params["travel_class"] = "1"
            params["exclude_basic"] = "true"

        data = await self._fetch(client, params)
        raw_groups = (data.get("best_flights") or []) + (data.get("other_flights") or [])
        results: List[FlightOption] = []

        for idx, item in enumerate(raw_groups):
            legs = item.get("flights") or []
            price = item.get("price")
            if not legs or price is None:
                continue

            first_leg = legs[0]
            last_leg = legs[-1]
            stops = max(0, len(legs) - 1)
            if nonstop_only and stops > 0:
                continue

            dep_airport = first_leg.get("departure_airport", {}).get("id", origins[0])
            arr_airport = last_leg.get("arrival_airport", {}).get("id", destinations[0])
            dep_time = _extract_hhmm(first_leg.get("departure_airport", {}).get("time", ""))
            arr_time = _extract_hhmm(last_leg.get("arrival_airport", {}).get("time", ""))
            airline = first_leg.get("airline", "Unknown Airline")
            flight_num = first_leg.get("flight_number")
            duration = int(item.get("total_duration") or first_leg.get("duration") or 0)

            uid_seed = f"{date}-{dep_airport}-{arr_airport}-{airline}-{dep_time}-{price}-{idx}"
            fid = hashlib.md5(uid_seed.encode("utf-8")).hexdigest()[:10]

            results.append(
                FlightOption(
                    id=fid,
                    airline=airline,
                    airline_logo=item.get("airline_logo") or first_leg.get("airline_logo"),
                    flight_number=flight_num,
                    departure_airport=dep_airport,
                    arrival_airport=arr_airport,
                    departure_time=dep_time,
                    arrival_time=arr_time,
                    duration_minutes=duration,
                    stops=stops,
                    price=int(price),
                    currency="USD",
                    booking_url=build_airline_booking_url(
                        airline, dep_airport, arr_airport, date
                    ),
                )
            )

        return results
