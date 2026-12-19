export type BookingRequest = {
  id: string;
  name: string;
  kind: "Video" | "Voice";
  minutes: number;
  amount: string;
  handle: string;
  history: string;
  responseHours: number;
  date: string;
  message: string;
  day: string;
  dayNumber: string;
  time: string;
};

export type UpcomingCall = {
  id: string;
  name: string;
  day: string;
  dayNumber: string;
  time: string;
  kind: "Video" | "Voice";
  minutes: number;
  amount: string;
  startsAt?: number;
};

export type BookingDecision = { requestId: string; action: "accepted" | "declined"; at: number; reason?: string; note?: string; sendLink?: boolean };
export const DEMO_IDENTITY = "demo@example.com";
export const bookingKey = (identity: string, field: string) => `pm-booking:${encodeURIComponent(identity.toLowerCase())}:${field}`;
export function storedBooking(identity: string, field: string) {
  const own = localStorage.getItem(bookingKey(identity, field));
  return own !== null ? own : identity.toLowerCase() === DEMO_IDENTITY ? localStorage.getItem(field) : null;
}

export const requests: BookingRequest[] = [
  { id: "priya-oct-8", name: "Priya Sharma", kind: "Video", minutes: 30, amount: "1,500", handle: "@priya.wellness", history: "First-time booking", responseHours: 22, date: "Thu, Oct 8 · 4:00 – 4:30 PM", day: "THU", dayNumber: "8", time: "4:00 – 4:30 PM", message: "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit." },
  { id: "rohan-oct-9", name: "Rohan Mehta", kind: "Voice", minutes: 15, amount: "800", handle: "@rohan.lifts", history: "Booked 2 calls before", responseHours: 40, date: "Fri, Oct 9 · 11:00 – 11:15 AM", day: "FRI", dayNumber: "9", time: "11:00 – 11:15 AM", message: "Quick fitness Q&A, following up on your last reel." },
];

export const initialCalls: UpcomingCall[] = [
  { id: "kabir-oct-5", name: "Kabir Singh", day: "TODAY", dayNumber: "5", time: "4:00 – 4:30 PM", kind: "Video", minutes: 30, amount: "1,500" },
  { id: "ananya-oct-7", name: "Ananya Rao", day: "WED", dayNumber: "7", time: "6:00 – 6:15 PM", kind: "Voice", minutes: 15, amount: "800" },
  { id: "meera-oct-10", name: "Meera Iyer", day: "SAT", dayNumber: "10", time: "12:00 – 12:30 PM", kind: "Video", minutes: 30, amount: "1,500" },
];

export function loadPending(identity = DEMO_IDENTITY): string[] {
  try {
    const saved = JSON.parse(storedBooking(identity, "pending") || "null");
    if (Array.isArray(saved)) return saved.map(value => typeof value === "number" ? requests[value]?.id : value).filter((id): id is string => typeof id === "string" && requests.some(request => request.id === id));
  } catch { /* Keep the demo defaults if stored data is malformed. */ }
  return requests.map(request => request.id);
}

export function loadCalls(identity = DEMO_IDENTITY, origin = Date.now()): UpcomingCall[] {
  try {
    const saved = JSON.parse(storedBooking(identity, "calls") || "null");
    if (Array.isArray(saved)) {
      const seen = new Set<string>();
      return saved.map((item, index): UpcomingCall | null => {
      if (!Array.isArray(item)) {
        const call = item as UpcomingCall;
        const base = initialCalls.find(defaultCall => defaultCall.id === call.id);
        return { ...call, startsAt: base ? origin + (base.id === "kabir-oct-5" ? 8100000 : (initialCalls.indexOf(base) + 1) * 86400000) : Number.isFinite(call.startsAt) ? call.startsAt : origin + (index + 1) * 86400000 };
      }
      const [name, day, dayNumber, time, info] = item as string[];
      const kind: "Video" | "Voice" = info?.includes("Voice") ? "Voice" : "Video";
      const minutes = Number(info?.match(/(\d+) min/)?.[1] || 30);
      const amount = info?.match(/₹([\d,]+)/)?.[1] || (kind === "Voice" ? "800" : "1,500");
      return { id: `${name.toLowerCase().replace(/\W+/g, "-")}-${dayNumber}-${index}`, name, day, dayNumber, time, kind, minutes, amount, startsAt: origin + (index === 0 ? 8100000 : (index + 1) * 86400000) };
    }).filter((item): item is UpcomingCall => { if (item === null || typeof item.id !== "string" || typeof item.name !== "string" || (item.kind !== "Video" && item.kind !== "Voice") || !Number.isFinite(item.startsAt) || typeof item.time !== "string" || typeof item.amount !== "string" || seen.has(item.id)) return false; seen.add(item.id); return true; });
    }
  } catch { /* Keep the demo defaults if stored data is malformed. */ }
  return initialCalls.map((call, index) => ({ ...call, startsAt: origin + (index === 0 ? 8100000 : (index + 1) * 86400000) }));
}

export function loadDecisions(identity: string): BookingDecision[] {
  try {
    const saved = JSON.parse(storedBooking(identity, "decisions") || "null");
    if (Array.isArray(saved)) return saved.filter(item => item && requests.some(request => request.id === item.requestId) && ["accepted", "declined"].includes(item.action) && Number.isFinite(item.at));
  } catch { /* Ignore malformed local demo state. */ }
  return [];
}

export function portrait(name: string) {
  return `/${name.split(" ")[0].toLowerCase()}.png`;
}
