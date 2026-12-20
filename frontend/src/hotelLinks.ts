import { Lang, TRANSLATIONS } from "./i18n";

const AIRPORT_FALLBACK_AREAS: Record<string, string> = {
  SFO: "Millbrae South San Francisco near SFO",
  SJC: "Santa Clara North San Jose near SJC",
  OAK: "Oakland Airport San Leandro",
  LAX: "El Segundo near LAX",
  BUR: "Burbank Airport",
  SNA: "Irvine Costa Mesa near SNA",
};

export interface BuiltHotelLink {
  provider: string;
  label: string;
  url: string;
}

export function buildDynamicHotelLinks(
  workCity: string,
  fallbackAirport: string,
  checkinDate: string,
  checkoutDate: string,
  maxPrice: number | null,
  lang: Lang
): BuiltHotelLink[] {
  const t = TRANSLATIONS[lang];
  const trimmedCity = workCity.trim();
  const displayTarget = trimmedCity || fallbackAirport.toUpperCase();
  const searchLocation =
    trimmedCity ||
    AIRPORT_FALLBACK_AREAS[fallbackAirport.toUpperCase()] ||
    `near ${fallbackAirport.toUpperCase()} airport`;

  const priceClause =
    maxPrice && maxPrice > 0 ? ` under $${maxPrice} per night` : "";
  const googleQ = encodeURIComponent(
    `cheap motel hotel in ${searchLocation}${priceClause} ${checkinDate} to ${checkoutDate}`
  );

  const bookingSs = encodeURIComponent(searchLocation);
  const bookingPriceParam =
    maxPrice && maxPrice > 0
      ? `&nflt=${encodeURIComponent(`price=USD-min-${maxPrice}-1`)}`
      : "";

  const pricelineLoc = encodeURIComponent(searchLocation);
  const pricelinePriceParam =
    maxPrice && maxPrice > 0 ? `&maxPrice=${maxPrice}` : "";

  return [
    {
      provider: "google_hotels",
      label: t.hotelGoogle(displayTarget),
      url: `https://www.google.com/travel/hotels?q=${googleQ}`,
    },
    {
      provider: "booking",
      label: t.hotelBooking,
      url: `https://www.booking.com/searchresults.html?ss=${bookingSs}&checkin=${checkinDate}&checkout=${checkoutDate}&group_adults=1&no_rooms=1&order=price${bookingPriceParam}`,
    },
    {
      provider: "priceline",
      label: t.hotelPriceline(displayTarget),
      url: `https://www.priceline.com/relax/in/${pricelineLoc}/from/${checkinDate}/to/${checkoutDate}/rooms/1?sort=PRICE${pricelinePriceParam}`,
    },
  ];
}
