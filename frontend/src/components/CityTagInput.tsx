import React, { useMemo, useRef, useState } from "react";
import { X } from "lucide-react";

const COMMON_WORK_CITIES = [
  "Mountain View, CA",
  "Sunnyvale, CA",
  "Palo Alto, CA",
  "Santa Clara, CA",
  "San Jose, CA",
  "San Mateo, CA",
  "Menlo Park, CA",
  "Redwood City, CA",
  "Cupertino, CA",
  "San Francisco, CA",
  "South San Francisco, CA",
  "Foster City, CA",
  "Millbrae, CA",
  "Fremont, CA",
  "Los Angeles, CA",
  "Santa Monica, CA",
  "Culver City, CA",
  "Irvine, CA",
  "Seattle, WA",
  "Bellevue, WA",
  "Redmond, WA",
  "New York, NY",
  "Austin, TX",
  "Boston, MA",
  "Chicago, IL",
];

interface CityTagInputProps {
  value: string[];
  placeholder: string;
  onChange: (next: string[]) => void;
}

export const CityTagInput: React.FC<CityTagInputProps> = ({
  value,
  placeholder,
  onChange,
}) => {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return COMMON_WORK_CITIES.filter(
      (city) => !value.includes(city) && city.toLowerCase().includes(q)
    ).slice(0, 6);
  }, [query, value]);

  const addCity = (city: string) => {
    const cleaned = city.trim();
    if (!cleaned || value.includes(cleaned)) return;
    onChange([...value, cleaned]);
    setQuery("");
    setOpen(false);
    inputRef.current?.focus();
  };

  const removeCity = (city: string) => {
    onChange(value.filter((c) => c !== city));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (suggestions.length > 0 && query.trim().length >= 2) {
        addCity(suggestions[0]);
      } else if (query.trim()) {
        addCity(query.trim());
      }
    } else if (e.key === "Backspace" && !query && value.length > 0) {
      removeCity(value[value.length - 1]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div className="relative mt-1.5">
      <div
        onClick={() => inputRef.current?.focus()}
        className="flex min-h-[38px] flex-wrap items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 focus-within:border-blue-500 focus-within:ring-1 focus-within:ring-blue-500"
      >
        {value.map((city) => (
          <span
            key={city}
            className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200"
          >
            {city}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeCity(city);
              }}
              aria-label={`Remove ${city}`}
              className="rounded-sm p-0.5 text-emerald-600 hover:bg-emerald-100 hover:text-emerald-900"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={value.length === 0 ? placeholder : "+ Add city"}
          className="min-w-[120px] flex-1 bg-transparent text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none"
        />
      </div>

      {open && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 z-50 mt-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          {suggestions.map((city) => (
            <button
              key={city}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                addCity(city);
              }}
              className="block w-full px-3 py-2 text-left text-xs font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-900"
            >
              {city}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
