import React, { useMemo, useRef, useState } from "react";
import { X } from "lucide-react";

interface AirportEntry {
  code: string;
  city: string;
  name: string;
  aliases: string[];
}

const AIRPORTS: AirportEntry[] = [
  // Greater Los Angeles
  { code: "LAX", city: "Los Angeles", name: "Los Angeles Intl", aliases: ["la", "洛杉矶", "socal"] },
  { code: "BUR", city: "Burbank / Los Angeles", name: "Hollywood Burbank", aliases: ["la", "los angeles", "洛杉矶", "burbank"] },
  { code: "SNA", city: "Orange County / Santa Ana", name: "John Wayne Airport", aliases: ["la", "oc", "irvine", "los angeles", "橙县", "尔湾", "洛杉矶"] },
  { code: "ONT", city: "Ontario / Los Angeles", name: "Ontario Intl", aliases: ["la", "los angeles", "安大略", "洛杉矶"] },
  { code: "LGB", city: "Long Beach / Los Angeles", name: "Long Beach Airport", aliases: ["la", "los angeles", "长滩", "洛杉矶"] },
  // SF Bay Area
  { code: "SFO", city: "San Francisco", name: "San Francisco Intl", aliases: ["sf", "bay area", "湾区", "旧金山", "三藩"] },
  { code: "SJC", city: "San Jose", name: "San Jose Mineta Intl", aliases: ["bay area", "silicon valley", "湾区", "圣何塞", "硅谷"] },
  { code: "OAK", city: "Oakland", name: "Oakland Intl", aliases: ["bay area", "sf", "湾区", "奥克兰"] },
  // California Other
  { code: "SAN", city: "San Diego", name: "San Diego Intl", aliases: ["圣地亚哥"] },
  { code: "SMF", city: "Sacramento", name: "Sacramento Intl", aliases: ["萨克拉门托"] },
  { code: "SBA", city: "Santa Barbara", name: "Santa Barbara Municipal", aliases: ["圣巴巴拉"] },
  // Pacific Northwest
  { code: "SEA", city: "Seattle", name: "Seattle-Tacoma Intl", aliases: ["西雅图", "bellevue", "redmond"] },
  { code: "PDX", city: "Portland", name: "Portland Intl", aliases: ["波特兰"] },
  // NYC / Northeast
  { code: "JFK", city: "New York", name: "John F. Kennedy Intl", aliases: ["nyc", "manhattan", "纽约"] },
  { code: "EWR", city: "Newark / New York", name: "Newark Liberty Intl", aliases: ["nyc", "nj", "new jersey", "纽约", "纽瓦克"] },
  { code: "LGA", city: "New York", name: "LaGuardia Airport", aliases: ["nyc", "manhattan", "纽约"] },
  { code: "BOS", city: "Boston", name: "Boston Logan Intl", aliases: ["波士顿"] },
  { code: "DCA", city: "Washington, D.C.", name: "Reagan National", aliases: ["dc", "华盛顿"] },
  { code: "IAD", city: "Washington, D.C.", name: "Dulles Intl", aliases: ["dc", "华盛顿"] },
  { code: "BWI", city: "Baltimore / D.C.", name: "Baltimore/Washington Intl", aliases: ["dc", "巴尔的摩"] },
  { code: "PHL", city: "Philadelphia", name: "Philadelphia Intl", aliases: ["费城"] },
  // Texas
  { code: "AUS", city: "Austin", name: "Austin-Bergstrom Intl", aliases: ["奥斯汀"] },
  { code: "DFW", city: "Dallas / Fort Worth", name: "Dallas/Fort Worth Intl", aliases: ["达拉斯"] },
  { code: "DAL", city: "Dallas", name: "Dallas Love Field", aliases: ["达拉斯"] },
  { code: "IAH", city: "Houston", name: "George Bush Intercontinental", aliases: ["休斯顿"] },
  { code: "HOU", city: "Houston", name: "William P. Hobby", aliases: ["休斯顿"] },
  // Mountain / Southwest / Midwest / South
  { code: "LAS", city: "Las Vegas", name: "Harry Reid Intl", aliases: ["vegas", "拉斯维加斯"] },
  { code: "PHX", city: "Phoenix", name: "Phoenix Sky Harbor Intl", aliases: ["凤凰城"] },
  { code: "DEN", city: "Denver", name: "Denver Intl", aliases: ["丹佛"] },
  { code: "SLC", city: "Salt Lake City", name: "Salt Lake City Intl", aliases: ["盐湖城"] },
  { code: "ORD", city: "Chicago", name: "O'Hare Intl", aliases: ["芝加哥"] },
  { code: "MDW", city: "Chicago", name: "Midway Intl", aliases: ["芝加哥"] },
  { code: "ATL", city: "Atlanta", name: "Hartsfield-Jackson Intl", aliases: ["亚特兰大"] },
  { code: "MIA", city: "Miami", name: "Miami Intl", aliases: ["迈阿密"] },
  { code: "FLL", city: "Fort Lauderdale / Miami", name: "Fort Lauderdale-Hollywood", aliases: ["miami", "迈阿密"] },
  { code: "MCO", city: "Orlando", name: "Orlando Intl", aliases: ["奥兰多"] },
  { code: "CLT", city: "Charlotte", name: "Charlotte Douglas Intl", aliases: ["夏洛特"] },
  { code: "RDU", city: "Raleigh-Durham", name: "Raleigh-Durham Intl", aliases: ["罗利"] },
  { code: "MSP", city: "Minneapolis", name: "Minneapolis–Saint Paul Intl", aliases: ["明尼阿波利斯"] },
  { code: "DTW", city: "Detroit", name: "Detroit Metro", aliases: ["底特律"] },
];

interface AirportTagInputProps {
  value: string[];
  placeholder: string;
  onChange: (next: string[]) => void;
}

export const AirportTagInput: React.FC<AirportTagInputProps> = ({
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
    return AIRPORTS.filter((a) => {
      if (value.includes(a.code)) return false;
      return (
        a.code.toLowerCase().includes(q) ||
        a.city.toLowerCase().includes(q) ||
        a.name.toLowerCase().includes(q) ||
        a.aliases.some((alias) => alias.toLowerCase().includes(q))
      );
    }).slice(0, 6);
  }, [query, value]);

  const addCode = (code: string) => {
    const cleaned = code.trim().toUpperCase();
    if (!cleaned || value.includes(cleaned)) return;
    onChange([...value, cleaned]);
    setQuery("");
    setOpen(false);
    inputRef.current?.focus();
  };

  const removeCode = (code: string) => {
    onChange(value.filter((c) => c !== code));
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (suggestions.length > 0) {
        addCode(suggestions[0].code);
      } else if (/^[a-zA-Z]{3}$/.test(query.trim())) {
        addCode(query.trim());
      }
    } else if (e.key === "Backspace" && !query && value.length > 0) {
      removeCode(value[value.length - 1]);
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
        {value.map((code) => (
          <span
            key={code}
            className="inline-flex items-center gap-1 rounded-md bg-blue-50 px-2 py-0.5 text-xs font-bold text-blue-800 ring-1 ring-blue-200"
          >
            {code}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeCode(code);
              }}
              aria-label={`Remove ${code}`}
              className="rounded-sm p-0.5 text-blue-500 hover:bg-blue-100 hover:text-blue-900"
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
          placeholder={value.length === 0 ? placeholder : "+ City / Code"}
          className="min-w-[90px] flex-1 bg-transparent text-sm font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none"
        />
      </div>

      {open && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 z-50 mt-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
          {suggestions.map((item) => (
            <button
              key={item.code}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                addCode(item.code);
              }}
              className="flex w-full items-center justify-between px-3 py-2 text-left text-xs transition hover:bg-blue-50"
            >
              <div>
                <span className="font-bold text-slate-900">{item.code}</span>
                <span className="ml-2 font-medium text-slate-700">
                  {item.city}
                </span>
              </div>
              <span className="truncate text-[11px] text-slate-400">
                {item.name}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
