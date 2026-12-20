from urllib.parse import quote, quote_plus


def build_airline_booking_url(
    airline: str,
    origin: str,
    destination: str,
    date: str,
) -> str:
    """Return a direct one-way booking/search URL on the carrier's website when supported."""
    name = (airline or "").strip().lower()
    orig = origin.strip().upper()
    dest = destination.strip().upper()

    if "alaska" in name:
        return (
            f"https://www.alaskaair.com/search/results"
            f"?O={orig}&D={dest}&OD={date}&A=1&C=0&L=0&RT=false"
        )
    if "southwest" in name:
        return (
            f"https://www.southwest.com/air/booking/select.html"
            f"?tripType=oneway&originationAirportCode={orig}"
            f"&destinationAirportCode={dest}&departureDate={date}"
            f"&adultPassengersCount=1&fareType=USD&passengerType=ADULT"
        )
    if "united" in name:
        return (
            f"https://www.united.com/en/us/fsr/choose-flights"
            f"?f={orig}&t={dest}&d={date}&tt=1&sc=7&px=1&taxng=1&newHP=True&clm=7&st=bestmatches"
        )
    if "delta" in name:
        # Delta's SPA rejects manual query-parameter deep links without a session token (#SFAF073).
        # Routing via Google Flights pre-filtered to Delta gives a working 1-click handoff into Delta checkout.
        q = f"Flights to {dest} from {orig} on {date} one way Delta"
        return f"https://www.google.com/travel/flights?q={quote_plus(q)}"
    if "american" in name:
        slices = quote(
            f'[{{"orig":"{orig}","origNearby":false,"dest":"{dest}","destNearby":false,"date":"{date}"}}]'
        )
        return (
            f"https://www.aa.com/booking/search"
            f"?locale=en_US&pax=1&adult=1&type=OneWay&searchType=Revenue&cabin=&carriers=ALL&slices={slices}"
        )
    if "jetblue" in name:
        return (
            f"https://www.jetblue.com/booking/flights"
            f"?from={orig}&to={dest}&depart={date}&isMultiCity=false&noOfRoute=1"
            f"&lang=en&adults=1&children=0&infants=0&roundTripFaresFlag=false&usePoints=false"
        )
    if "frontier" in name:
        return (
            f"https://booking.flyfrontier.com/Flight/InternalSelect"
            f"?o1={orig}&d1={dest}&dd1={date}&adt=1&ftype=OW"
        )
    if "spirit" in name:
        return (
            f"https://www.spirit.com/book/flights"
            f"?origin={orig}&destination={dest}&departDate={date}&adults=1&tripType=oneWay"
        )

    # Fallback to Google Flights for less common carriers
    q = f"Flights to {dest} from {orig} on {date} one way {airline}"
    return f"https://www.google.com/travel/flights?q={quote_plus(q)}"
