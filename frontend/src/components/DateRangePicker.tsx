import React, { useEffect, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { Lang, TRANSLATIONS } from "../i18n";

interface DateRangePickerProps {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  lang: Lang;
  onChange: (start: string, end: string) => void;
}

function parseISO(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDisplay(iso: string, lang: Lang): string {
  const d = parseISO(iso);
  if (lang === "zh") {
    return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
  }
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatMonthTitle(year: number, month: number, lang: Lang): string {
  const d = new Date(year, month, 1);
  if (lang === "zh") {
    return `${year}年${month + 1}月`;
  }
  return d.toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  startDate,
  endDate,
  lang,
  onChange,
}) => {
  const t = TRANSLATIONS[lang];
  const [open, setOpen] = useState(false);
  const [pickingEnd, setPickingEnd] = useState(false);
  const [draftStart, setDraftStart] = useState(startDate);
  const [hoverDate, setHoverDate] = useState<string | null>(null);

  const initial = parseISO(startDate);
  const [viewYear, setViewYear] = useState(initial.getFullYear());
  const [viewMonth, setViewMonth] = useState(initial.getMonth());

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
        setPickingEnd(false);
        setHoverDate(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const openPicker = () => {
    if (!open) {
      const s = parseISO(startDate);
      setViewYear(s.getFullYear());
      setViewMonth(s.getMonth());
      setDraftStart(startDate);
      setPickingEnd(false);
      setHoverDate(null);
    }
    setOpen((prev) => !prev);
  };

  const shiftMonth = (delta: number) => {
    const d = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(d.getFullYear());
    setViewMonth(d.getMonth());
  };

  const handleDayClick = (iso: string) => {
    if (!pickingEnd) {
      setDraftStart(iso);
      setPickingEnd(true);
      onChange(iso, iso > endDate ? iso : endDate);
    } else {
      if (iso < draftStart) {
        onChange(iso, draftStart);
      } else {
        onChange(draftStart, iso);
      }
      setPickingEnd(false);
      setHoverDate(null);
      setOpen(false);
    }
  };

  const activeStart = pickingEnd ? draftStart : startDate;
  const activeEnd = pickingEnd
    ? hoverDate && hoverDate >= draftStart
      ? hoverDate
      : draftStart
    : endDate;

  const renderMonth = (year: number, month: number) => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<string | null> = [];

    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push(toISO(new Date(year, month, day)));
    }

    return (
      <div className="w-64">
        <div className="mb-2 text-center text-sm font-bold text-slate-800">
          {formatMonthTitle(year, month, lang)}
        </div>
        <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-semibold text-slate-400">
          {t.days.map((d, i) => (
            <div key={i} className="py-1">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1 text-center text-xs">
          {cells.map((iso, idx) => {
            if (!iso) return <div key={`empty-${idx}`} />;
            const isStart = iso === activeStart;
            const isEnd = iso === activeEnd;
            const inRange = iso > activeStart && iso < activeEnd;

            return (
              <button
                key={iso}
                type="button"
                onClick={() => handleDayClick(iso)}
                onMouseEnter={() => {
                  if (pickingEnd) setHoverDate(iso);
                }}
                className={`mx-auto flex h-8 w-8 items-center justify-center rounded-lg font-medium transition ${
                  isStart || isEnd
                    ? "bg-blue-600 font-bold text-white shadow-sm"
                    : inRange
                    ? "bg-blue-100 text-blue-900"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {Number(iso.slice(-2))}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const nextMonthDate = new Date(viewYear, viewMonth + 1, 1);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={openPicker}
        className="mt-1.5 flex w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-sm font-medium text-slate-800 transition hover:border-blue-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        <span>
          {formatDisplay(startDate, lang)} – {formatDisplay(endDate, lang)}
        </span>
        <Calendar className="h-4 w-4 shrink-0 text-slate-400" />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
          <div className="mb-3 flex items-center justify-between">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              aria-label="Previous month"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <span className="text-xs font-semibold text-blue-600">
              {pickingEnd
                ? lang === "zh"
                  ? "请选择结束日期"
                  : "Select end date"
                : lang === "zh"
                ? "请选择开始日期"
                : "Select start date"}
            </span>

            <button
              type="button"
              onClick={() => shiftMonth(1)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              aria-label="Next month"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-col gap-5 sm:flex-row">
            {renderMonth(viewYear, viewMonth)}
            <div className="hidden border-l border-slate-100 sm:block" />
            {renderMonth(nextMonthDate.getFullYear(), nextMonthDate.getMonth())}
          </div>
        </div>
      )}
    </div>
  );
};
