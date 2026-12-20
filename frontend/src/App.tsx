import React, { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Calendar,
  ExternalLink,
  Filter,
  Globe,
  PlaneLanding,
  PlaneTakeoff,
} from "lucide-react";
import { FlightCard } from "./components/FlightCard";
import { SearchForm } from "./components/SearchForm";
import { buildRoundTripBookingUrl } from "./airlineLinks";
import { buildDynamicHotelLinks } from "./hotelLinks";
import { searchCommuteChunked } from "./searchClient";
import {
  formatShortDate,
  formatWeekOfMonday,
  Lang,
  TRANSLATIONS,
} from "./i18n";
import {
  CommuteSearchRequest,
  CommuteSearchResponse,
  DayPairOption,
  FlightOption,
} from "./types";

interface WeekSelection {
  pairId: string;
  outboundId?: string;
  returnId?: string;
}

function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getDefaultDateRange(): { start_date: string; end_date: string } {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  const end = new Date(start);
  end.setDate(end.getDate() + 69); // ~10 weeks default
  return { start_date: toISODate(start), end_date: toISODate(end) };
}

const DEFAULT_RANGE = getDefaultDateRange();

const DEFAULT_FORM: CommuteSearchRequest = {
  start_date: DEFAULT_RANGE.start_date,
  end_date: DEFAULT_RANGE.end_date,
  outbound_days: [1, 2],
  return_days: [3, 4],
  outbound_time_start: "06:00",
  outbound_time_end: "10:30",
  return_time_start: "16:30",
  return_time_end: "22:00",
  origin_airports: ["LAX"],
  destination_airports: ["SFO", "SJC"],
  rto_days: 3,
  nonstop_only: true,
  exclude_basic: false,
};

export default function App() {
  const [lang, setLang] = useState<Lang>("en");
  const t = TRANSLATIONS[lang];

  const [form, setForm] = useState<CommuteSearchRequest>(DEFAULT_FORM);

  const [loading, setLoading] = useState(false);
  const [progressText, setProgressText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CommuteSearchResponse | null>(null);

  const [activeWeekIdx, setActiveWeekIdx] = useState(0);
  const [selections, setSelections] = useState<Record<number, WeekSelection>>(
    {}
  );
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [workCities, setWorkCities] = useState<string[]>([]);
  const [maxHotelPrice, setMaxHotelPrice] = useState("120");
  const [serpApiKey, setSerpApiKey] = useState<string>(() => {
    try {
      return localStorage.getItem("super_commuter_serpapi_key") || "";
    } catch {
      return "";
    }
  });

  const handleSerpApiKeyChange = (val: string) => {
    setSerpApiKey(val);
    try {
      if (val.trim()) {
        localStorage.setItem("super_commuter_serpapi_key", val.trim());
      } else {
        localStorage.removeItem("super_commuter_serpapi_key");
      }
    } catch {
      // Ignore storage errors
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!result || result.weeks.length === 0) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") {
        setActiveWeekIdx((i) => Math.min(result.weeks.length - 1, i + 1));
      } else if (e.key === "ArrowLeft") {
        setActiveWeekIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [result]);

  const availableAirlines = useMemo(() => {
    if (!result) return [];
    const set = new Set<string>();
    result.weeks.forEach((wk) =>
      wk.day_pairs.forEach((pair) => {
        pair.outbound_flights.forEach((f) => set.add(f.airline));
        pair.return_flights.forEach((f) => set.add(f.airline));
      })
    );
    return Array.from(set).sort();
  }, [result]);

  const filterByAirline = (flights: FlightOption[]): FlightOption[] => {
    if (selectedAirlines.length === 0) return flights;
    return flights.filter((f) => selectedAirlines.includes(f.airline));
  };

  const toggleAirline = (airline: string) => {
    setSelectedAirlines((prev) =>
      prev.includes(airline)
        ? prev.filter((a) => a !== airline)
        : [...prev, airline]
    );
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      form.origin_airports.length === 0 ||
      form.destination_airports.length === 0
    ) {
      setError(
        lang === "zh"
          ? "请至少选择一个出发机场和一个到达机场。"
          : "Please select at least one origin airport and one destination airport."
      );
      return;
    }
    setLoading(true);
    setProgressText(null);
    setError(null);

    try {
      const data = await searchCommuteChunked(
        form,
        serpApiKey,
        (done, total) => {
          setProgressText(t.searchingProgress(done, total));
        }
      );
      setResult(data);
      setActiveWeekIdx(0);
      setSelectedAirlines([]);

      const initialSelections: Record<number, WeekSelection> = {};
      data.weeks.forEach((week, idx) => {
        const firstPair = week.day_pairs[0];
        if (firstPair) {
          initialSelections[idx] = {
            pairId: firstPair.pair_id,
            outboundId: firstPair.outbound_flights[0]?.id,
            returnId: firstPair.return_flights[0]?.id,
          };
        }
      });
      setSelections(initialSelections);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch flights");
    } finally {
      setLoading(false);
      setProgressText(null);
    }
  };

  const activeWeek = result?.weeks[activeWeekIdx];
  const activeSelection = selections[activeWeekIdx];

  const activePair: DayPairOption | undefined = useMemo(() => {
    if (!activeWeek) return undefined;
    return (
      activeWeek.day_pairs.find((p) => p.pair_id === activeSelection?.pairId) ||
      activeWeek.day_pairs[0]
    );
  }, [activeWeek, activeSelection]);

  const filteredOutbound = useMemo(
    () => (activePair ? filterByAirline(activePair.outbound_flights) : []),
    [activePair, selectedAirlines]
  );

  const filteredReturn = useMemo(
    () => (activePair ? filterByAirline(activePair.return_flights) : []),
    [activePair, selectedAirlines]
  );

  const selectedOutbound =
    filteredOutbound.find((f) => f.id === activeSelection?.outboundId) ||
    filteredOutbound[0];
  const selectedReturn =
    filteredReturn.find((f) => f.id === activeSelection?.returnId) ||
    filteredReturn[0];

  const getWeekTotal = (weekIdx: number): number | null => {
    const wk = result?.weeks[weekIdx];
    const sel = selections[weekIdx];
    if (!wk || !sel) return null;
    const pair =
      wk.day_pairs.find((p) => p.pair_id === sel.pairId) || wk.day_pairs[0];
    if (!pair) return null;
    const outList = filterByAirline(pair.outbound_flights);
    const retList = filterByAirline(pair.return_flights);
    const outF = outList.find((f) => f.id === sel.outboundId) || outList[0];
    const retF = retList.find((f) => f.id === sel.returnId) || retList[0];
    if (outF && retF) return outF.price + retF.price;
    return null;
  };

  const grandTotal = useMemo(() => {
    if (!result) return 0;
    return result.weeks.reduce(
      (sum, _, idx) => sum + (getWeekTotal(idx) || 0),
      0
    );
  }, [result, selections, selectedAirlines]);

  const activeHotelAirport =
    selectedOutbound?.arrival_airport ||
    form.destination_airports[0] ||
    "SFO";
  const parsedMaxHotelPrice = (() => {
    const n = Number(maxHotelPrice);
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
  })();
  const activeHotelGroups = useMemo(() => {
    if (!activePair) return [];
    const targets =
      workCities.length > 0 ? workCities : [activeHotelAirport];
    return targets.map((target) => ({
      target,
      links: buildDynamicHotelLinks(
        workCities.length > 0 ? target : "",
        activeHotelAirport,
        activePair.outbound_date,
        activePair.return_date,
        parsedMaxHotelPrice,
        lang
      ),
    }));
  }, [workCities, activeHotelAirport, activePair, parsedMaxHotelPrice, lang]);

  const selectDayPair = (pair: DayPairOption) => {
    const outList = filterByAirline(pair.outbound_flights);
    const retList = filterByAirline(pair.return_flights);
    setSelections((prev) => ({
      ...prev,
      [activeWeekIdx]: {
        pairId: pair.pair_id,
        outboundId: outList[0]?.id,
        returnId: retList[0]?.id,
      },
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-16">
      {/* Header with Top-Right Language Toggle */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              ✈️ {t.appTitle}
            </h1>
            <p className="text-xs text-slate-500">{t.appSubtitle}</p>
          </div>

          <div className="flex items-center gap-3">
            {result && (
              <span className="hidden rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 sm:inline-block">
                {t.cacheStats(result.cached_queries, result.live_queries)}
              </span>
            )}

            {/* EN / 中文 Switcher */}
            <div className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold">
              <Globe className="mx-1.5 h-3.5 w-3.5 text-slate-400" />
              <button
                type="button"
                onClick={() => setLang("en")}
                className={`rounded-md px-2.5 py-1 transition ${
                  lang === "en"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => setLang("zh")}
                className={`rounded-md px-2.5 py-1 transition ${
                  lang === "zh"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                中文
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto mt-6 max-w-6xl space-y-5 px-4">
        <SearchForm
          form={form}
          workCities={workCities}
          maxHotelPrice={maxHotelPrice}
          serpApiKey={serpApiKey}
          loading={loading}
          progressText={progressText}
          lang={lang}
          onFormChange={setForm}
          onWorkCitiesChange={setWorkCities}
          onMaxHotelPriceChange={setMaxHotelPrice}
          onSerpApiKeyChange={handleSerpApiKeyChange}
          onSubmit={handleSearch}
        />

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <strong>{t.errorPrefix}</strong> {error}
          </div>
        )}

        {/* Multi-Week Selector & Overview Bar (above Airlines & Weekly Card) */}
        {result && result.weeks.length > 0 && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold text-slate-800">
                {t.allWeeksOverview(result.weeks.length)}
              </div>
              <span className="text-sm font-semibold text-slate-700">
                {t.totalAcrossWeeks(result.weeks.length)}{" "}
                <strong className="text-blue-700">${grandTotal}</strong>
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {result.weeks.map((wk, idx) => {
                const total = getWeekTotal(idx);
                const isActive = idx === activeWeekIdx;
                return (
                  <button
                    key={wk.week_number}
                    type="button"
                    onClick={() => setActiveWeekIdx(idx)}
                    className={`rounded-xl px-3.5 py-2 text-left text-xs transition ${
                      isActive
                        ? "bg-blue-600 text-white shadow-sm"
                        : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                    }`}
                  >
                    <div className="font-bold">
                      {formatWeekOfMonday(wk.week_start_date, lang)}
                    </div>
                    <div className="opacity-85">
                      {total !== null ? `$${total}` : "—"}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Instant Airline Filter Bar (below Weeks Overview) */}
        {result && availableAirlines.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-500">
              <Filter className="h-3.5 w-3.5" />
              {t.airlines}:
            </span>
            <button
              type="button"
              onClick={() => setSelectedAirlines([])}
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                selectedAirlines.length === 0
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {t.allAirlines(availableAirlines.length)}
            </button>
            {availableAirlines.map((airline) => {
              const active = selectedAirlines.includes(airline);
              return (
                <button
                  key={airline}
                  type="button"
                  onClick={() => toggleAirline(airline)}
                  className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {airline}
                </button>
              );
            })}
          </div>
        )}

        {/* Weekly Split-Pane View */}
        {result && activeWeek && activePair && (
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
              {/* Top Date & Week Header */}
              <div className="border-b border-slate-200 bg-slate-50/70 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-blue-600">
                      <Calendar className="h-3.5 w-3.5" />
                      <span>
                        {t.weekOf(
                          formatWeekOfMonday(activeWeek.week_start_date, lang),
                          activeWeek.week_number,
                          result.weeks.length
                        )}
                      </span>
                    </div>
                    <h2 className="mt-1 text-lg font-bold text-slate-900">
                      {formatShortDate(activePair.outbound_date, lang)} ➔{" "}
                      {formatShortDate(activePair.return_date, lang)}
                      <span className="ml-2 text-sm font-normal text-slate-500">
                        ({t.daysNights(activePair.nights)})
                      </span>
                    </h2>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <div className="rounded-xl bg-white px-4 py-2 text-right shadow-sm ring-1 ring-slate-200">
                      <div className="text-xs text-slate-500">
                        {t.selectedWeekTotal}
                      </div>
                      <div className="text-xl font-bold text-blue-700">
                        {getWeekTotal(activeWeekIdx) !== null
                          ? `$${getWeekTotal(activeWeekIdx)}`
                          : "—"}
                      </div>
                    </div>

                    {selectedOutbound &&
                      selectedReturn &&
                      selectedOutbound.airline === selectedReturn.airline && (
                        <a
                          href={buildRoundTripBookingUrl(
                            selectedOutbound.airline,
                            selectedOutbound.departure_airport,
                            selectedOutbound.arrival_airport,
                            activePair.outbound_date,
                            activePair.return_date
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700"
                        >
                          {t.bookRoundTrip(selectedOutbound.airline)}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                  </div>
                </div>

                {/* Day-pair selector tabs */}
                {activeWeek.day_pairs.length > 1 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {activeWeek.day_pairs.map((pair) => {
                      const isCurrent = pair.pair_id === activePair.pair_id;
                      const outFiltered = filterByAirline(pair.outbound_flights);
                      const retFiltered = filterByAirline(pair.return_flights);
                      const minEst =
                        outFiltered[0] && retFiltered[0]
                          ? outFiltered[0].price + retFiltered[0].price
                          : null;
                      return (
                        <button
                          key={pair.pair_id}
                          type="button"
                          onClick={() => selectDayPair(pair)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                            isCurrent
                              ? "bg-slate-900 text-white"
                              : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {formatShortDate(pair.outbound_date, lang)} →{" "}
                          {formatShortDate(pair.return_date, lang)}
                          {minEst !== null && (
                            <span className="ml-1.5 opacity-80">
                              ({t.fromPrice(minEst)})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Split Pane: Left = Outbound, Right = Return */}
              <div className="grid grid-cols-1 divide-y divide-slate-200 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
                {/* Left: Outbound */}
                <div className="p-4 sm:p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
                      <PlaneTakeoff className="h-4 w-4 text-blue-600" />
                      {t.outboundTitle} —{" "}
                      {formatShortDate(activePair.outbound_date, lang)}
                    </h3>
                    <span className="text-xs font-medium text-slate-500">
                      {t.flightsCount(filteredOutbound.length)}
                    </span>
                  </div>

                  {filteredOutbound.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                      {t.noOutbound}
                    </div>
                  ) : (
                    <div className="max-h-[540px] space-y-3 overflow-y-auto pr-1">
                      {filteredOutbound.map((flight, idx) => (
                        <FlightCard
                          key={flight.id}
                          flight={flight}
                          rank={idx + 1}
                          selected={selectedOutbound?.id === flight.id}
                          lang={lang}
                          onSelect={() =>
                            setSelections((prev) => ({
                              ...prev,
                              [activeWeekIdx]: {
                                ...prev[activeWeekIdx],
                                pairId: activePair.pair_id,
                                outboundId: flight.id,
                              },
                            }))
                          }
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Right: Return */}
                <div className="p-4 sm:p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="flex items-center gap-2 text-sm font-bold text-slate-800">
                      <PlaneLanding className="h-4 w-4 text-indigo-600" />
                      {t.returnTitle} —{" "}
                      {formatShortDate(activePair.return_date, lang)}
                    </h3>
                    <span className="text-xs font-medium text-slate-500">
                      {t.flightsCount(filteredReturn.length)}
                    </span>
                  </div>

                  {filteredReturn.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
                      {t.noReturn}
                    </div>
                  ) : (
                    <div className="max-h-[540px] space-y-3 overflow-y-auto pr-1">
                      {filteredReturn.map((flight, idx) => (
                        <FlightCard
                          key={flight.id}
                          flight={flight}
                          rank={idx + 1}
                          selected={selectedReturn?.id === flight.id}
                          lang={lang}
                          onSelect={() =>
                            setSelections((prev) => ({
                              ...prev,
                              [activeWeekIdx]: {
                                ...prev[activeWeekIdx],
                                pairId: activePair.pair_id,
                                returnId: flight.id,
                              },
                            }))
                          }
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Budget Stays / Motels Bar (supports multiple Work Cities) */}
              <div className="border-t border-slate-200 bg-slate-50/50 px-5 py-4">
                <div className="space-y-3">
                  {activeHotelGroups.map((group) => (
                    <div
                      key={group.target}
                      className="flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                        <Building2 className="h-4 w-4 text-slate-500" />
                        <span>
                          {t.budgetStays(
                            group.target,
                            activePair.outbound_date,
                            activePair.return_date,
                            activePair.nights
                          )}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {group.links.map((link) => (
                          <a
                            key={`${group.target}-${link.provider}`}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
                          >
                            {link.label}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
          </div>
        )}
      </main>
    </div>
  );
}
