import React from "react";
import { MapPin, Search } from "lucide-react";
import { Lang, TRANSLATIONS } from "../i18n";
import { CommuteSearchRequest } from "../types";
import { DateRangePicker } from "./DateRangePicker";

interface SearchFormProps {
  form: CommuteSearchRequest;
  originInput: string;
  destInput: string;
  workCity: string;
  maxHotelPrice: string;
  loading: boolean;
  lang: Lang;
  onFormChange: (next: CommuteSearchRequest) => void;
  onOriginInputChange: (val: string) => void;
  onDestInputChange: (val: string) => void;
  onWorkCityChange: (val: string) => void;
  onMaxHotelPriceChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export const SearchForm: React.FC<SearchFormProps> = ({
  form,
  originInput,
  destInput,
  workCity,
  maxHotelPrice,
  loading,
  lang,
  onFormChange,
  onOriginInputChange,
  onDestInputChange,
  onWorkCityChange,
  onMaxHotelPriceChange,
  onSubmit,
}) => {
  const t = TRANSLATIONS[lang];

  const toggleDay = (field: "outbound_days" | "return_days", dayIdx: number) => {
    const current = form[field];
    const exists = current.includes(dayIdx);
    const updated = exists
      ? current.filter((d) => d !== dayIdx)
      : [...current, dayIdx].sort((a, b) => a - b);
    if (updated.length === 0) return;
    onFormChange({ ...form, [field]: updated });
  };

  const estimatedWeeks = (() => {
    const start = new Date(`${form.start_date}T00:00:00`);
    const end = new Date(`${form.end_date}T00:00:00`);
    const diffDays = Math.floor(
      (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (Number.isNaN(diffDays) || diffDays < 0) return 0;
    return Math.max(1, Math.ceil((diffDays + 1) / 7));
  })();

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Origin Airports */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t.originAirports}
          </label>
          <input
            type="text"
            value={originInput}
            onChange={(e) => onOriginInputChange(e.target.value)}
            placeholder={t.originPlaceholder}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {/* Destination Airports */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t.destAirports}
          </label>
          <input
            type="text"
            value={destInput}
            onChange={(e) => onDestInputChange(e.target.value)}
            placeholder={t.destPlaceholder}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {/* Date Range (From -> To) */}
        <div>
          <label className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-500">
            <span>{t.dateRange}</span>
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold normal-case text-blue-700">
              {t.weekUnit(estimatedWeeks)}
            </span>
          </label>
          <DateRangePicker
            startDate={form.start_date}
            endDate={form.end_date}
            lang={lang}
            onChange={(start_date, end_date) =>
              onFormChange({ ...form, start_date, end_date })
            }
          />
        </div>
      </div>

      {/* Days of week selectors + RTO Days bar */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t.outboundDays}
          </label>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {t.days.map((label, idx) => {
              const active = form.outbound_days.includes(idx);
              return (
                <button
                  type="button"
                  key={`out-${idx}`}
                  onClick={() => toggleDay("outbound_days", idx)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-blue-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t.returnDays}
          </label>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {t.days.map((label, idx) => {
              const active = form.return_days.includes(idx);
              return (
                <button
                  type="button"
                  key={`ret-${idx}`}
                  onClick={() => toggleDay("return_days", idx)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-indigo-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t.rtoDays}
          </label>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {[null, 2, 3, 4, 5].map((val) => {
              const active = form.rto_days === val;
              const label = val === null ? t.rtoAny : t.rtoOption(val);
              return (
                <button
                  type="button"
                  key={`rto-${String(val)}`}
                  onClick={() => onFormChange({ ...form, rto_days: val })}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-emerald-600 text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Time ranges, Nonstop toggle & Search button */}
      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t.outboundWindow}
          </label>
          <div className="mt-1.5 flex items-center gap-2">
            <input
              type="time"
              value={form.outbound_time_start}
              onChange={(e) =>
                onFormChange({ ...form, outbound_time_start: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
            />
            <span className="text-slate-400">–</span>
            <input
              type="time"
              value={form.outbound_time_end}
              onChange={(e) =>
                onFormChange({ ...form, outbound_time_end: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t.returnWindow}
          </label>
          <div className="mt-1.5 flex items-center gap-2">
            <input
              type="time"
              value={form.return_time_start}
              onChange={(e) =>
                onFormChange({ ...form, return_time_start: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
            />
            <span className="text-slate-400">–</span>
            <input
              type="time"
              value={form.return_time_end}
              onChange={(e) =>
                onFormChange({ ...form, return_time_end: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
            />
          </div>
        </div>

        <div className="flex flex-col justify-end pb-2">
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
            <input
              type="checkbox"
              checked={form.nonstop_only}
              onChange={(e) =>
                onFormChange({ ...form, nonstop_only: e.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            {t.nonstopOnly}
          </label>
        </div>

        <div className="flex items-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Search className="h-4 w-4" />
            {loading ? t.searching : t.searchWeeks(estimatedWeeks)}
          </button>
        </div>
      </div>

      {/* Hotel Preferences: Work City + Max Price per night */}
      <div className="mt-4 grid grid-cols-1 gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-1 lg:col-span-2">
          <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            {t.workCityLabel}
          </label>
          <input
            type="text"
            value={workCity}
            onChange={(e) => onWorkCityChange(e.target.value)}
            placeholder={t.workCityPlaceholder}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t.maxHotelPriceLabel}
          </label>
          <input
            type="number"
            min={0}
            step={10}
            value={maxHotelPrice}
            onChange={(e) => onMaxHotelPriceChange(e.target.value)}
            placeholder={t.maxHotelPricePlaceholder}
            className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>
      </div>
    </form>
  );
};
