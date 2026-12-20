from typing import Dict, List
from urllib.parse import quote_plus

from app.models import HotelLink


# Map common commuter destination airports to practical budget-stay neighborhoods
AIRPORT_STAY_AREAS: Dict[str, str] = {
    "SFO": "Millbrae South San Francisco near SFO airport",
    "SJC": "Santa Clara North San Jose near SJC airport",
    "OAK": "Oakland Airport San Leandro",
    "LAX": "El Segundo Inglewood near LAX airport",
    "BUR": "Burbank Airport North Hollywood",
    "SNA": "Costa Mesa Irvine near SNA airport",
    "SEA": "SeaTac near Seattle airport",
    "BOS": "East Boston Revere near Logan airport",
    "EWR": "Newark Elizabeth near EWR airport",
    "JFK": "Jamaica Queens near JFK airport",
    "LGA": "East Elmhurst Queens near LGA airport",
    "AUS": "Austin Airport Riverside",
    "ORD": "Rosemont Schiller Park near O'Hare airport",
}


def build_hotel_links(airport_code: str, checkin_date: str, checkout_date: str) -> List[HotelLink]:
    """Generate pre-filled budget hotel / motel deep links sorted by lowest price."""
    code = airport_code.upper()
    area = AIRPORT_STAY_AREAS.get(code, f"budget motel near {code} airport")

    google_q = quote_plus(f"cheap motel hotel {area} {checkin_date} to {checkout_date}")
    booking_ss = quote_plus(area)
    priceline_q = quote_plus(f"{code} Airport")

    return [
        HotelLink(
            provider="google_hotels",
            label=f"Google Hotels ({code} budget)",
            url=f"https://www.google.com/travel/hotels?q={google_q}",
        ),
        HotelLink(
            provider="booking",
            label=f"Booking.com (Lowest Price)",
            url=(
                f"https://www.booking.com/searchresults.html"
                f"?ss={booking_ss}&checkin={checkin_date}&checkout={checkout_date}"
                f"&group_adults=1&no_rooms=1&order=price"
            ),
        ),
        HotelLink(
            provider="priceline",
            label=f"Priceline Motels ({code})",
            url=(
                f"https://www.priceline.com/relax/in/{priceline_q}"
                f"/from/{checkin_date}/to/{checkout_date}/rooms/1?sort=PRICE"
            ),
        ),
    ]
