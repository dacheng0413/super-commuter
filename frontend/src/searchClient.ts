import { CommuteSearchRequest, CommuteSearchResponse, WeekPlan } from "./types";

const CACHE_STORAGE_KEY = "super_commuter_week_cache_v1";
const CACHE_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

interface CachedWeekEntry {
  savedAt: number;
  weeks: WeekPlan[];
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

function splitIntoWeekChunks(
  startISO: string,
  endISO: string
): Array<{ start: string; end: string }> {
  const start = parseISO(startISO);
  const end = parseISO(endISO);
  const chunks: Array<{ start: string; end: string }> = [];

  // Align week boundaries to Sunday..Saturday
  const firstSun = new Date(start);
  firstSun.setDate(start.getDate() - start.getDay());

  const cursor = new Date(firstSun);
  while (cursor <= end) {
    const sat = new Date(cursor);
    sat.setDate(cursor.getDate() + 6);

    const chunkStart = cursor < start ? start : cursor;
    const chunkEnd = sat > end ? end : sat;
    if (chunkStart <= chunkEnd) {
      chunks.push({ start: toISO(chunkStart), end: toISO(chunkEnd) });
    }
    cursor.setDate(cursor.getDate() + 7);
  }
  return chunks;
}

function readCacheStore(): Record<string, CachedWeekEntry> {
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, CachedWeekEntry>;
  } catch {
    return {};
  }
}

function writeCacheStore(store: Record<string, CachedWeekEntry>): void {
  try {
    const now = Date.now();
    // Prune expired entries to keep localStorage lean
    const pruned: Record<string, CachedWeekEntry> = {};
    for (const [k, v] of Object.entries(store)) {
      if (now - v.savedAt <= CACHE_TTL_MS) {
        pruned[k] = v;
      }
    }
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(pruned));
  } catch {
    // Ignore storage quota errors
  }
}

function makeChunkKey(req: CommuteSearchRequest, start: string, end: string): string {
  return JSON.stringify({
    start,
    end,
    o: [...req.origin_airports].sort(),
    d: [...req.destination_airports].sort(),
    od: req.outbound_days,
    rd: req.return_days,
    ots: req.outbound_time_start,
    ote: req.outbound_time_end,
    rts: req.return_time_start,
    rte: req.return_time_end,
    rto: req.rto_days,
    ns: req.nonstop_only,
    eb: req.exclude_basic,
  });
}

export async function searchCommuteChunked(
  form: CommuteSearchRequest,
  serpApiKey: string,
  onProgress?: (completed: number, total: number) => void
): Promise<CommuteSearchResponse> {
  const chunks = splitIntoWeekChunks(form.start_date, form.end_date);
  const store = readCacheStore();
  const now = Date.now();

  const allWeeks: WeekPlan[] = [];
  let cachedQueries = 0;
  let liveQueries = 0;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (serpApiKey.trim()) {
    headers["X-SerpApi-Key"] = serpApiKey.trim();
  }

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    const key = makeChunkKey(form, chunk.start, chunk.end);
    const cached = store[key];

    if (cached && now - cached.savedAt <= CACHE_TTL_MS) {
      allWeeks.push(...cached.weeks);
      cachedQueries += cached.weeks.reduce(
        (acc, w) => acc + Math.max(1, w.day_pairs.length),
        0
      );
      onProgress?.(i + 1, chunks.length);
      continue;
    }

    const payload: CommuteSearchRequest = {
      ...form,
      start_date: chunk.start,
      end_date: chunk.end,
    };

    const resp = await fetch("/api/search", {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });

    if (!resp.ok) {
      const errBody = await resp.json().catch(() => ({}));
      throw new Error(errBody.detail || `Request failed (${resp.status})`);
    }

    const data: CommuteSearchResponse = await resp.json();
    cachedQueries += data.cached_queries;
    liveQueries += data.live_queries;
    allWeeks.push(...data.weeks);

    store[key] = { savedAt: Date.now(), weeks: data.weeks };
    writeCacheStore(store);
    onProgress?.(i + 1, chunks.length);
  }

  // Renumber weeks sequentially 1..N
  const numberedWeeks = allWeeks.map((wk, idx) => ({
    ...wk,
    week_number: idx + 1,
  }));

  return {
    data_source: "serpapi",
    cached_queries: cachedQueries,
    live_queries: liveQueries,
    weeks: numberedWeeks,
  };
}
