export interface CommuteSearchRequest {
  start_date: string;
  end_date: string;
  outbound_days: number[];
  return_days: number[];
  outbound_time_start: string;
  outbound_time_end: string;
  return_time_start: string;
  return_time_end: string;
  origin_airports: string[];
  destination_airports: string[];
  rto_days: number | null;
  nonstop_only: boolean;
  exclude_basic: boolean;
}

export interface FlightOption {
  id: string;
  airline: string;
  airline_logo?: string | null;
  flight_number?: string | null;
  departure_airport: string;
  arrival_airport: string;
  departure_time: string;
  arrival_time: string;
  duration_minutes: number;
  stops: number;
  price: number;
  currency: string;
  booking_url: string;
}

export interface HotelLink {
  provider: string;
  label: string;
  url: string;
}

export interface DayPairOption {
  pair_id: string;
  outbound_date: string;
  outbound_day_label: string;
  return_date: string;
  return_day_label: string;
  nights: number;
  outbound_flights: FlightOption[];
  return_flights: FlightOption[];
  hotel_links_by_airport: Record<string, HotelLink[]>;
}

export interface WeekPlan {
  week_number: number;
  week_start_date: string;
  week_label: string;
  day_pairs: DayPairOption[];
}

export interface CommuteSearchResponse {
  data_source: "serpapi";
  cached_queries: number;
  live_queries: number;
  weeks: WeekPlan[];
}
