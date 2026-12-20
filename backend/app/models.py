from datetime import date
from typing import List, Optional
from pydantic import BaseModel, Field, field_validator, model_validator


class CommuteSearchRequest(BaseModel):
    start_date: str = Field(
        pattern=r"^\d{4}-\d{2}-\d{2}$",
        description="Search range start date (YYYY-MM-DD)",
    )
    end_date: str = Field(
        pattern=r"^\d{4}-\d{2}-\d{2}$",
        description="Search range end date (YYYY-MM-DD)",
    )
    # 0 = Sunday, 1 = Monday, ..., 6 = Saturday
    outbound_days: List[int] = Field(
        default=[1, 2],
        min_length=1,
        description="Outbound weekdays (0=Sun .. 6=Sat)",
    )
    return_days: List[int] = Field(
        default=[3, 4],
        min_length=1,
        description="Return weekdays (0=Sun .. 6=Sat)",
    )
    outbound_time_start: str = Field(default="06:00", pattern=r"^\d{2}:\d{2}$")
    outbound_time_end: str = Field(default="10:30", pattern=r"^\d{2}:\d{2}$")
    return_time_start: str = Field(default="16:30", pattern=r"^\d{2}:\d{2}$")
    return_time_end: str = Field(default="22:00", pattern=r"^\d{2}:\d{2}$")
    origin_airports: List[str] = Field(default=["LAX"], min_length=1)
    destination_airports: List[str] = Field(default=["SFO", "SJC"], min_length=1)
    rto_days: Optional[int] = Field(
        default=3,
        ge=2,
        le=7,
        description="Exact number of commute days (inclusive, e.g. 3 = Mon-Wed or Tue-Thu / 2 nights). None = any duration.",
    )
    nonstop_only: bool = Field(default=True)
    exclude_basic: bool = Field(
        default=False,
        description="Exclude Basic Economy fares (passes travel_class=1 & exclude_basic=true to SerpApi)",
    )

    @model_validator(mode="after")
    def validate_date_range(self) -> "CommuteSearchRequest":
        start = date.fromisoformat(self.start_date)
        end = date.fromisoformat(self.end_date)
        if end < start:
            raise ValueError("end_date must be on or after start_date")
        if (end - start).days > 185:
            raise ValueError("Date range cannot exceed 185 days (~26 weeks)")
        return self

    @field_validator("origin_airports", "destination_airports")
    @classmethod
    def normalize_airports(cls, v: List[str]) -> List[str]:
        cleaned = [code.strip().upper() for code in v if code.strip()]
        if not cleaned:
            raise ValueError("At least one valid IATA airport code is required")
        return list(dict.fromkeys(cleaned))

    @field_validator("outbound_days", "return_days")
    @classmethod
    def validate_days(cls, v: List[int]) -> List[int]:
        unique = sorted(set(v))
        for d in unique:
            if d < 0 or d > 6:
                raise ValueError("Day values must be between 0 (Sun) and 6 (Sat)")
        return unique


class FlightOption(BaseModel):
    id: str
    airline: str
    airline_logo: Optional[str] = None
    flight_number: Optional[str] = None
    departure_airport: str
    arrival_airport: str
    departure_time: str  # HH:MM
    arrival_time: str  # HH:MM
    duration_minutes: int
    stops: int
    price: int
    currency: str = "USD"
    booking_url: str


class HotelLink(BaseModel):
    provider: str
    label: str
    url: str


class DayPairOption(BaseModel):
    pair_id: str
    outbound_date: str  # YYYY-MM-DD
    outbound_day_label: str  # e.g. "Mon, Jan 11"
    return_date: str  # YYYY-MM-DD
    return_day_label: str  # e.g. "Wed, Jan 13"
    nights: int
    outbound_flights: List[FlightOption]
    return_flights: List[FlightOption]
    hotel_links_by_airport: dict  # airport_code -> List[HotelLink]


class WeekPlan(BaseModel):
    week_number: int
    week_start_date: str  # YYYY-MM-DD (Sunday of that week)
    week_label: str  # e.g. "Week 1 (Jan 10 – Jan 16)"
    day_pairs: List[DayPairOption]


class CommuteSearchResponse(BaseModel):
    data_source: str  # "serpapi"
    cached_queries: int
    live_queries: int
    weeks: List[WeekPlan]
