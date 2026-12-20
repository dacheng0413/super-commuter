import asyncio
from datetime import date, timedelta
from typing import Dict, List, Optional, Set, Tuple

import httpx

from app.cache import FlightCache
from app.models import (
    CommuteSearchRequest,
    CommuteSearchResponse,
    DayPairOption,
    FlightOption,
    WeekPlan,
)
from app.providers.serpapi_flights import SerpApiFlightsProvider
from app.services.hotel_links import build_hotel_links


def _hhmm_to_minutes(hhmm: str) -> int:
    h, m = hhmm.split(":")
    return int(h) * 60 + int(m)


def _filter_and_sort(
    flights: List[FlightOption],
    time_start: str,
    time_end: str,
    nonstop_only: bool,
) -> List[FlightOption]:
    start_m = _hhmm_to_minutes(time_start)
    end_m = _hhmm_to_minutes(time_end)

    filtered = []
    for f in flights:
        if nonstop_only and f.stops > 0:
            continue
        dep_m = _hhmm_to_minutes(f.departure_time)
        if start_m <= dep_m <= end_m:
            filtered.append(f)

    filtered.sort(key=lambda x: (x.price, x.duration_minutes, x.departure_time))
    return filtered


def _sunday_of_week(ref: date) -> date:
    days_since_sun = (ref.weekday() + 1) % 7
    return ref - timedelta(days=days_since_sun)


def _format_day_label(d: date) -> str:
    return d.strftime("%a, %b %d")


async def plan_commute(
    req: CommuteSearchRequest,
    serpapi_key: Optional[str],
    cache: FlightCache,
) -> CommuteSearchResponse:
    if not serpapi_key:
        raise ValueError(
            "SERPAPI_API_KEY is not configured. Add it to backend/.env or provide it in the UI."
        )

    range_start = date.fromisoformat(req.start_date)
    range_end = date.fromisoformat(req.end_date)
    first_sunday = _sunday_of_week(range_start)

    week_schedules: List[Tuple[int, date, List[Tuple[date, date]]]] = []
    unique_outbound_dates: Set[str] = set()
    unique_return_dates: Set[str] = set()

    week_sun = first_sunday
    week_counter = 0
    while week_sun <= range_end:
        pairs: List[Tuple[date, date]] = []
        for out_day in req.outbound_days:
            out_dt = week_sun + timedelta(days=out_day)
            if out_dt < range_start or out_dt > range_end:
                continue
            for ret_day in req.return_days:
                if ret_day > out_day:
                    ret_dt = week_sun + timedelta(days=ret_day)
                    inclusive_days = (ret_dt - out_dt).days + 1
                    if req.rto_days is not None and inclusive_days != req.rto_days:
                        continue
                    if ret_dt <= range_end:
                        pairs.append((out_dt, ret_dt))
                        unique_outbound_dates.add(out_dt.isoformat())
                        unique_return_dates.add(ret_dt.isoformat())
        if pairs:
            week_counter += 1
            week_schedules.append((week_counter, week_sun, pairs))
        week_sun += timedelta(days=7)

    outbound_map: Dict[str, List[FlightOption]] = {}
    return_map: Dict[str, List[FlightOption]] = {}

    provider = SerpApiFlightsProvider(api_key=serpapi_key, cache=cache)
    sem = asyncio.Semaphore(5)

    async with httpx.AsyncClient() as client:
        async def fetch_out(d_str: str) -> None:
            async with sem:
                outbound_map[d_str] = await provider.search_one_way(
                    client,
                    req.origin_airports,
                    req.destination_airports,
                    d_str,
                    req.nonstop_only,
                    req.exclude_basic,
                )

        async def fetch_ret(d_str: str) -> None:
            async with sem:
                return_map[d_str] = await provider.search_one_way(
                    client,
                    req.destination_airports,
                    req.origin_airports,
                    d_str,
                    req.nonstop_only,
                    req.exclude_basic,
                )

        await asyncio.gather(
            *(fetch_out(d) for d in sorted(unique_outbound_dates)),
            *(fetch_ret(d) for d in sorted(unique_return_dates)),
        )

    weeks_out: List[WeekPlan] = []
    for week_num, week_sun, pairs in week_schedules:
        week_sat = week_sun + timedelta(days=6)
        day_pair_options: List[DayPairOption] = []

        for out_dt, ret_dt in pairs:
            out_str = out_dt.isoformat()
            ret_str = ret_dt.isoformat()
            out_flights = _filter_and_sort(
                outbound_map.get(out_str, []),
                req.outbound_time_start,
                req.outbound_time_end,
                req.nonstop_only,
            )
            ret_flights = _filter_and_sort(
                return_map.get(ret_str, []),
                req.return_time_start,
                req.return_time_end,
                req.nonstop_only,
            )

            airports_for_hotels = sorted(
                set(req.destination_airports)
                | {f.arrival_airport for f in out_flights}
            )
            hotel_map = {
                code: build_hotel_links(code, out_str, ret_str)
                for code in airports_for_hotels
            }

            day_pair_options.append(
                DayPairOption(
                    pair_id=f"{out_str}_{ret_str}",
                    outbound_date=out_str,
                    outbound_day_label=_format_day_label(out_dt),
                    return_date=ret_str,
                    return_day_label=_format_day_label(ret_dt),
                    nights=(ret_dt - out_dt).days,
                    outbound_flights=out_flights,
                    return_flights=ret_flights,
                    hotel_links_by_airport=hotel_map,
                )
            )

        weeks_out.append(
            WeekPlan(
                week_number=week_num,
                week_start_date=week_sun.isoformat(),
                week_label=f"Week {week_num} ({week_sun.strftime('%b %d')} – {week_sat.strftime('%b %d')})",
                day_pairs=day_pair_options,
            )
        )

    return CommuteSearchResponse(
        data_source="serpapi",
        cached_queries=provider.cached_queries,
        live_queries=provider.live_queries,
        weeks=weeks_out,
    )
