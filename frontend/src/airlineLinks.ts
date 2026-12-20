export function buildRoundTripBookingUrl(
  airline: string,
  origin: string,
  destination: string,
  outboundDate: string,
  returnDate: string
): string {
  const name = (airline || "").trim().toLowerCase();
  const orig = origin.trim().toUpperCase();
  const dest = destination.trim().toUpperCase();

  if (name.includes("alaska")) {
    return `https://www.alaskaair.com/search/results?A=1&C=0&L=0&O=${orig}&D=${dest}&OD=${outboundDate}&DD=${returnDate}&RT=true`;
  }
  if (name.includes("southwest")) {
    return `https://www.southwest.com/air/booking/select.html?tripType=roundtrip&originationAirportCode=${orig}&destinationAirportCode=${dest}&departureDate=${outboundDate}&returnDate=${returnDate}&adultPassengersCount=1&fareType=USD&passengerType=ADULT`;
  }
  if (name.includes("united")) {
    return `https://www.united.com/en/us/fsr/choose-flights?f=${orig}&t=${dest}&d=${outboundDate}&r=${returnDate}&tt=0&sc=7&px=1&taxng=1&newHP=True&clm=7&st=bestmatches`;
  }
  if (name.includes("american")) {
    const slices = encodeURIComponent(
      JSON.stringify([
        { orig, origNearby: false, dest, destNearby: false, date: outboundDate },
        { orig: dest, origNearby: false, dest: orig, destNearby: false, date: returnDate },
      ])
    );
    return `https://www.aa.com/booking/search?locale=en_US&pax=1&adult=1&type=RoundTrip&searchType=Revenue&cabin=&carriers=ALL&slices=${slices}`;
  }
  if (name.includes("jetblue")) {
    return `https://www.jetblue.com/booking/flights?from=${orig}&to=${dest}&depart=${outboundDate}&return=${returnDate}&isMultiCity=false&noOfRoute=1&lang=en&adults=1&children=0&infants=0&sharedMarket=false&roundTripFaresFlag=true&usePoints=false`;
  }
  if (name.includes("frontier")) {
    return `https://booking.flyfrontier.com/Flight/InternalSelect?o1=${orig}&d1=${dest}&dd1=${outboundDate}&dd2=${returnDate}&adt=1&ftype=RT`;
  }
  if (name.includes("spirit")) {
    return `https://www.spirit.com/book/flights?origin=${orig}&destination=${dest}&departDate=${outboundDate}&returnDate=${returnDate}&adults=1&tripType=roundTrip`;
  }

  // Delta and other carriers route via Google Flights round-trip handoff
  const q = encodeURIComponent(
    `Flights to ${dest} from ${orig} on ${outboundDate} through ${returnDate} ${airline}`
  );
  return `https://www.google.com/travel/flights?q=${q}`;
}
