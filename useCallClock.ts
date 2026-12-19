import { useEffect, useState } from "react";
import { bookingKey } from "./booking-data";

export type CallPhase = "scheduled" | "join" | "live" | "ended";
export function phaseFor(startsAt: number, now: number, minutes: number): CallPhase {
  if (now < startsAt - 600_000) return "scheduled";
  if (now < startsAt) return "join";
  if (now < startsAt + minutes * 60_000) return "live";
  return "ended";
}
export function callTimeLabel(startsAt: number, now: number) {
  const remaining = startsAt - now;
  if (remaining <= 0) return `Started ${Math.max(0, Math.floor(-remaining / 60_000))} min ago`;
  if (remaining < 3_600_000) return `in ${Math.ceil(remaining / 60_000)} min`;
  return `in ${Math.floor(remaining / 3_600_000)}h ${Math.ceil((remaining % 3_600_000) / 60_000)}m`;
}
export default function useCallClock(identity: string) {
  const [origin] = useState(() => {
    const key = bookingKey(identity, "clock-origin");
    const saved = Number(sessionStorage.getItem(key));
    if (Number.isFinite(saved) && saved > 0) return saved;
    const created = Date.now();
    sessionStorage.setItem(key, String(created));
    return created;
  });
  const [now, setNow] = useState(Date.now);
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(timer); }, []);
  return { origin, now };
}
