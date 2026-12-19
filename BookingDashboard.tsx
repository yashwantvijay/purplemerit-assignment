import { ArrowRight, CalendarDays, ChevronRight, Clock3, Ellipsis, Phone, Radio, Sparkles, TrendingUp, Video } from "lucide-react";
import { portrait, type BookingRequest, type UpcomingCall } from "./booking-data";
import { callTimeLabel, phaseFor } from "./useCallClock";

function BookingPortrait({ name }: { name: string }) {
  return <span className={`booking-portrait ${name.split(" ")[0].toLowerCase()}`} aria-hidden="true"><img src={portrait(name)} alt="" /></span>;
}

type Props = {
  pending: BookingRequest[];
  calls: UpcomingCall[];
  now: number;
  availability: () => void;
  openRequest: (id: string, dialog: "detail" | "decline") => void;
  decide: (id: string, yes: boolean) => void;
  openCall: (id: string, dialog: "call" | "more" | "lobby", anchor?: DOMRect) => void;
  openMisc: (dialog: "Past calls" | "Brands") => void;
  afterDecline?: boolean;
};

const metrics = [
  { label: "Total live streams", icon: Radio, value: "1,000" },
  { label: "Total video calls", icon: Video, value: "1,000" },
  { label: "Total audio calls", icon: Phone, value: "1,000" },
  { label: "Total bookings", icon: CalendarDays, value: "1,000" },
];

function BookingMetrics() {
  return <section className="booking-metrics" aria-label="Booking metrics">{metrics.map(({ label, icon: Icon, value }) => <article className="booking-metric" key={label}><div className="booking-metric-main"><span className="booking-metric-icon"><Icon strokeWidth={1.8} /></span><div><span>{label}</span><strong>{value}</strong></div></div><div className="booking-metric-trend"><TrendingUp /><strong>+12</strong><span>from last week</span></div></article>)}</section>;
}

function BookingRequestCard({ request, open, decide, afterDecline = false }: { request: BookingRequest; open: Props["openRequest"]; decide: Props["decide"]; afterDecline?: boolean }) {
  const TypeIcon = request.kind === "Video" ? Video : Phone;
  return <article className="booking-request"><div className="booking-request-top"><div className="booking-request-identity"><BookingPortrait name={request.name} /><div><div className="booking-request-name"><strong>{request.name}</strong><span className="booking-kind"><TypeIcon /> {request.kind} · {request.minutes} min</span></div><p>{request.handle} · {request.history}</p></div></div><div className="booking-request-amount"><strong>₹{request.amount}</strong><span><Clock3 /> Respond in {request.responseHours}h</span></div></div><div className="booking-request-date"><CalendarDays /> {request.date}</div>{afterDecline && request.id === "rohan-oct-9" && <p className="booking-request-quote">“{request.message}”</p>}{request.id === "priya-oct-8" && <div className="booking-request-conflict"><Clock3 /> 1 other request for this time · the first one you accept gets the slot</div>}<div className="booking-request-actions"><button className="plain" onClick={() => open(request.id, "detail")}>View details <ChevronRight /></button><button onClick={() => open(request.id, "decline")}>Decline</button><button className="dark" onClick={() => decide(request.id, true)}>Accept</button></div></article>;
}

function PostDeclineStats({ pendingCount, callCount }: { pendingCount: number; callCount: number }) {
  return <section className="booking-post-stats" aria-label="Booking status"><div className="booking-post-stats-pair"><article><span>Needs your response</span><strong>{pendingCount}</strong><small>From fans and brands</small></article><article><span>Upcoming this week</span><strong>{callCount}</strong><small>Next: Today, 4:00 PM</small></article></div><article className="booking-post-earnings"><span>Earned from calls · Oct</span><strong>₹24,300</strong><small>+18% vs September</small></article></section>;
}

function UpcomingCallRow({ call, index, now, open }: { call: UpcomingCall; index: number; now: number; open: Props["openCall"] }) {
  const TypeIcon = call.kind === "Video" ? Video : Phone;
  const phase = phaseFor(call.startsAt || 0, now, call.minutes);
  const minutesLeft = Math.ceil(((call.startsAt || 0) - now) / 60_000);
  return <div className="booking-call-row"><div className={`booking-date-badge${index === 0 ? " today" : ""}`}><span>{call.day}</span><strong>{call.dayNumber}</strong></div><BookingPortrait name={call.name} /><div className="booking-call-info"><strong>{call.name}</strong><p><TypeIcon /> {call.time} · {call.kind} · {call.minutes} min · ₹{call.amount}</p></div>{phase === "join" ? <><span className="booking-call-countdown join"><Clock3 /> Starts in {minutesLeft} min</span><button className="booking-row-join" onClick={() => open(call.id, "lobby")}>Join</button></> : phase === "live" ? <><span className="booking-call-countdown live">● Live</span><button className="booking-row-join live" onClick={() => open(call.id, "lobby")}>Join now</button></> : index === 0 && phase === "scheduled" ? <span className="booking-call-countdown"><Clock3 /> Starts in 2h 15m</span> : <button onClick={() => open(call.id, "call")}>Details</button>}<button className="booking-call-more plain" aria-label={`More ${call.name}`} onClick={event => open(call.id, "more", event.currentTarget.getBoundingClientRect())}><Ellipsis /></button></div>;
}

function NextCallCard({ call, now, open }: { call: UpcomingCall; now: number; open: Props["openCall"] }) {
  const phase = phaseFor(call.startsAt || 0, now, call.minutes);
  return <article className={`booking-next${phase === "live" ? " live" : phase === "join" ? " joining" : ""}`}><div className="booking-next-top"><span>Next call</span><small>{callTimeLabel(call.startsAt || 0, now)}</small></div><div className="booking-next-person"><span className="booking-next-avatar">{call.name.charAt(0)}</span><div><strong>{call.name}</strong><p>{call.day} · {call.time.split(" –")[0]} PM · {call.kind} · {call.minutes} min</p></div></div><button disabled={phase === "scheduled" || phase === "ended"} onClick={() => open(call.id, "lobby")}>{phase === "scheduled" ? "Opens at 3:50 PM" : phase === "join" ? "Join call" : phase === "live" ? "Join now" : "Call ended"}</button><small>{phase === "join" ? `Check your camera and mic in the lobby before ${call.name.split(" ")[0]} joins.` : phase === "live" ? `${call.name.split(" ")[0]} is waiting for you.` : "You can join 10 minutes before the call."}</small></article>;
}

function AgentSummary({ open }: { open: Props["openMisc"] }) {
  return <button className="booking-agent" onClick={() => open("Brands")}><Sparkles /><span>Your AI agent spoke with 2 brands — Zomato and Lenskart</span><strong>View all <ArrowRight /></strong></button>;
}

export default function BookingDashboard({ pending, calls, now, availability, openRequest, decide, openCall, openMisc, afterDecline = false }: Props) {
  return <div className={`booking-dashboard${afterDecline ? " after-decline" : ""}`}><header className="booking-dashboard-head"><div><h1>Bookings</h1><p>Manage 1:1 call requests from fans and brands, and your upcoming calls.</p></div><button onClick={availability}><CalendarDays /> Manage availability &amp; Pricing</button></header><BookingMetrics /><div className="booking-dashboard-body"><div className="booking-left"><div className="booking-past"><button className="plain" onClick={() => openMisc("Past calls")}>Past calls <ChevronRight /></button></div><div className="booking-section-head"><h2>NEEDS YOUR RESPONSE <span>{pending.length}</span></h2><small>Unanswered requests expire after 48h, or 2h before the call</small></div><div className="booking-requests">{pending.length ? pending.map(request => <BookingRequestCard key={request.id} request={request} open={openRequest} decide={decide} afterDecline={afterDecline} />) : <p className="booking-empty">You’re all caught up.</p>}</div><div className="booking-section-head booking-upcoming-head"><h2>UPCOMING <span>{calls.length}</span></h2></div><div className="booking-upcoming">{calls.map((call, index) => <UpcomingCallRow key={call.id} call={call} index={index} now={now} open={openCall} />)}</div></div><div className="booking-right">{afterDecline && <PostDeclineStats pendingCount={pending.length} callCount={calls.length} />}{calls.length > 0 && <NextCallCard call={calls[0]} now={now} open={openCall} />}<AgentSummary open={openMisc} /></div></div></div>;
}
