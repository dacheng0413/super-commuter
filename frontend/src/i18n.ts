export type Lang = "en" | "zh";

export const TRANSLATIONS = {
  en: {
    appTitle: "Super Commuter",
    appSubtitle: "Multi-week flight & budget stay planner for weekly commuters",
    originAirports: "Origin Airports",
    originPlaceholder: "Type city or code (e.g. LA, LAX)",
    destAirports: "Destination Airports",
    destPlaceholder: "Type city or code (e.g. Bay Area, SFO)",
    dateRange: "Date Range (From – To)",
    weekUnit: (n: number) => (n === 1 ? "1 week" : `${n} weeks`),
    outboundDays: "Outbound Days",
    returnDays: "Return Days",
    rtoDays: "RTO Days",
    rtoAny: "Any",
    rtoOption: (d: number) => `${d}d (${d - 1}n)`,
    days: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
    outboundWindow: "Outbound Departure Window",
    returnWindow: "Return Departure Window",
    nonstopOnly: "Nonstop only",
    excludeBasic: "Exclude Basic Economy",
    serpApiKeyLabel: "SerpApi Key (saved in your browser only)",
    serpApiKeyPlaceholder: "Paste your SerpApi key (optional if set in local .env)",
    getKeyLink: "Get free key",
    searching: "Searching...",
    searchingProgress: (done: number, total: number) =>
      `Searching ${done}/${total}...`,
    searchWeeks: (n: number) =>
      n === 1 ? "Search 1 Week" : `Search ${n} Weeks`,
    cacheStats: (cached: number, live: number) =>
      `Cache: ${cached} | Live: ${live}`,
    airlines: "Airlines",
    allAirlines: (n: number) => `All (${n})`,
    weekOf: (weekLabel: string, cur: number, total: number) =>
      `${weekLabel} (${cur} of ${total})`,
    daysNights: (nights: number) =>
      `${nights + 1} days / ${nights} ${nights === 1 ? "night" : "nights"}`,
    selectedWeekTotal: "Selected Week Flight Total",
    fromPrice: (p: number) => `from $${p}`,
    outboundTitle: "Outbound",
    returnTitle: "Return",
    flightsCount: (n: number) => (n === 1 ? "1 flight" : `${n} flights`),
    noOutbound: "No matching outbound flights for your filters.",
    noReturn: "No matching return flights for your filters.",
    oneWay: "one-way",
    nonstop: "Nonstop",
    stops: (n: number) => (n === 1 ? "1 stop" : `${n} stops`),
    bookOn: (airline: string) => `Book on ${airline}`,
    bookRoundTrip: (airline: string) => `Book Round Trip (${airline})`,
    budgetStays: (target: string, start: string, end: string, nights: number) =>
      `Budget Stays / Motels near ${target} (${start} → ${end}, ${nights} ${
        nights === 1 ? "night" : "nights"
      })`,
    workCityLabel: "Work Cities",
    workCityPlaceholder: "Type city & press Enter (e.g. Mountain View, CA)",
    maxHotelPriceLabel: "Max / Night ($)",
    maxHotelPricePlaceholder: "e.g. 120",
    hotelGoogle: (code: string) => `Google Hotels (${code})`,
    hotelBooking: "Booking.com (Lowest Price)",
    hotelPriceline: (code: string) => `Priceline Motels (${code})`,
    next: "Next",
    prev: "Prev",
    allWeeksOverview: (n: number) => `All ${n} Weeks Overview`,
    totalAcrossWeeks: (n: number) => `Total (${n} wks):`,
    wkShort: (n: number) => `Wk ${n}`,
    errorPrefix: "Error:",
  },
  zh: {
    appTitle: "Super Commuter 通勤助手",
    appSubtitle: "跨城每周通勤多周机票比价与周边平价住宿规划",
    originAirports: "出发机场",
    originPlaceholder: "输入城市或机场代码（如 洛杉矶、LAX）",
    destAirports: "到达机场",
    destPlaceholder: "输入城市或机场代码（如 湾区、SFO）",
    dateRange: "日期范围（起 – 止）",
    weekUnit: (n: number) => `共 ${n} 周`,
    outboundDays: "去程星期",
    returnDays: "返程星期",
    rtoDays: "RTO 天数",
    rtoAny: "不限",
    rtoOption: (d: number) => `${d}天 (${d - 1}晚)`,
    days: ["周日", "周一", "周二", "周三", "周四", "周五", "周六"],
    outboundWindow: "去程起飞时间段",
    returnWindow: "返程起飞时间段",
    nonstopOnly: "仅限直飞",
    excludeBasic: "去掉 Basic 机票",
    serpApiKeyLabel: "SerpApi Key（仅保存在你的浏览器本地）",
    serpApiKeyPlaceholder: "填入你自己的 SerpApi Key（本地已配 .env 可留空）",
    getKeyLink: "免费获取 Key",
    searching: "查询中...",
    searchingProgress: (done: number, total: number) =>
      `查询中 ${done}/${total}...`,
    searchWeeks: (n: number) => `查询未来 ${n} 周`,
    cacheStats: (cached: number, live: number) =>
      `命中缓存: ${cached} | 实时请求: ${live}`,
    airlines: "航空公司",
    allAirlines: (n: number) => `全部 (${n})`,
    weekOf: (weekLabel: string, cur: number, total: number) =>
      `${weekLabel}（第 ${cur} / ${total} 周）`,
    daysNights: (nights: number) => `${nights + 1} 天 / ${nights} 晚`,
    selectedWeekTotal: "本周已选机票总价",
    fromPrice: (p: number) => `$${p} 起`,
    outboundTitle: "去程",
    returnTitle: "返程",
    flightsCount: (n: number) => `${n} 个航班`,
    noOutbound: "当前筛选条件下没有匹配的去程航班。",
    noReturn: "当前筛选条件下没有匹配的返程航班。",
    oneWay: "单程",
    nonstop: "直飞",
    stops: (n: number) => `经停 ${n} 次`,
    bookOn: (airline: string) => `去 ${airline} 官网订票`,
    bookRoundTrip: (airline: string) => `去 ${airline} 订往返票`,
    budgetStays: (target: string, start: string, end: string, nights: number) =>
      `${target} 周边便宜酒店 / Motel（${start} → ${end}，住 ${nights} 晚）`,
    workCityLabel: "上班城市（可多选）",
    workCityPlaceholder: "输入城市按回车添加（如 Mountain View, CA）",
    maxHotelPriceLabel: "每晚最高价 ($)",
    maxHotelPricePlaceholder: "例如 120",
    hotelGoogle: (code: string) => `Google 酒店 (${code})`,
    hotelBooking: "Booking.com（价格从低到高）",
    hotelPriceline: (code: string) => `Priceline 汽车旅馆 (${code})`,
    next: "下周",
    prev: "上周",
    allWeeksOverview: (n: number) => `全部 ${n} 周总览`,
    totalAcrossWeeks: (n: number) => `共 ${n} 周总计：`,
    wkShort: (n: number) => `第${n}周`,
    errorPrefix: "错误：",
  },
};

export function formatShortDate(isoDate: string, lang: Lang): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  if (lang === "zh") {
    const weekday = TRANSLATIONS.zh.days[dt.getDay()];
    return `${m}月${d}日 ${weekday}`;
  }
  return dt.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export function formatWeekOfMonday(weekStartSundayISO: string, lang: Lang): string {
  const [y, m, d] = weekStartSundayISO.split("-").map(Number);
  // week_start_date is Sunday -> Monday is +1 day
  const monday = new Date(y, m - 1, d + 1);
  if (lang === "zh") {
    return `${monday.getMonth() + 1}月${monday.getDate()}日那周`;
  }
  const monStr = monday.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  return `Week of ${monStr}`;
}
