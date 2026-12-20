import React from "react";
import { ExternalLink, Plane } from "lucide-react";
import { Lang, TRANSLATIONS } from "../i18n";
import { FlightOption } from "../types";

interface FlightCardProps {
  flight: FlightOption;
  rank: number;
  selected: boolean;
  lang: Lang;
  onSelect: () => void;
}

function formatDuration(mins: number, lang: Lang): string {
  if (!mins) return "—";
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (lang === "zh") {
    return h > 0 ? `${h}小时${m}分` : `${m}分`;
  }
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function format12Hour(hhmm: string): string {
  const [hStr, mStr] = hhmm.split(":");
  const h = Number(hStr);
  if (Number.isNaN(h) || !mStr) return hhmm;
  const period = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${period}`;
}

export const FlightCard: React.FC<FlightCardProps> = ({
  flight,
  rank,
  selected,
  lang,
  onSelect,
}) => {
  const t = TRANSLATIONS[lang];

  return (
    <div
      onClick={onSelect}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`cursor-pointer rounded-xl border p-4 transition-all ${
        selected
          ? "border-blue-600 bg-blue-50/70 shadow-sm ring-1 ring-blue-600"
          : "border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
              selected
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            #{rank}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-900">
                {flight.airline}
              </span>
              {flight.flight_number && (
                <span className="text-xs text-slate-400">
                  {flight.flight_number}
                </span>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-sm font-medium text-slate-700">
              <span>{format12Hour(flight.departure_time)}</span>
              <span className="text-xs text-slate-400">
                {flight.departure_airport}
              </span>
              <Plane className="h-3.5 w-3.5 text-slate-400" />
              <span>{format12Hour(flight.arrival_time)}</span>
              <span className="text-xs text-slate-400">
                {flight.arrival_airport}
              </span>
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="text-lg font-bold text-slate-900">
            ${flight.price}
          </div>
          <div className="text-xs text-slate-500">{t.oneWay}</div>
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs text-slate-500">
        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-2 py-0.5 font-medium ${
              flight.stops === 0
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            {flight.stops === 0 ? t.nonstop : t.stops(flight.stops)}
          </span>
          <span>{formatDuration(flight.duration_minutes, lang)}</span>
        </div>

        <a
          href={flight.booking_url}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold shadow-sm transition ${
            selected
              ? "bg-blue-600 text-white hover:bg-blue-700"
              : "border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white"
          }`}
        >
          {t.bookOn(flight.airline)} <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
};
