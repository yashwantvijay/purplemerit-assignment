import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import Availability from "./Availability";
import BookingSidebar from "./BookingSidebar";
import BookingIntro from "./BookingIntro";
import BookingDashboard from "./BookingDashboard";
import { BookingDetailsDrawer, BookingModal, BookingToast, CallNotification, DeclineBookingDialog, UpcomingCallMenu } from "./BookingOverlays";
import { bookingKey, loadCalls, loadDecisions, loadPending, requests, storedBooking, type BookingDecision, type UpcomingCall } from "./booking-data";
import useCallClock, { phaseFor } from "./useCallClock";

type BookingPage = "intro" | "calls" | "hours";
type Popup = "" | "detail" | "decline" | "call" | "more" | "cancel" | "lobby" | "Sign out" | "Brands" | "Past calls";
type Dismissals = { upcoming?: boolean; live?: boolean; remindAt?: number };

function loadDismissals(identity: string): Dismissals {
  try {
    const value = JSON.parse(storedBooking(identity, "dismissed") || "null");
    return value && typeof value === "object" && !Array.isArray(value) ? { upcoming: value.upcoming === true, live: value.live === true, remindAt: Number.isFinite(value.remindAt) ? value.remindAt : undefined } : {};
  } catch { return {}; }
}

export default function Bookings({ identity, logout }: { identity: string; logout: () => void }) {
  const { origin, now } = useCallClock(identity);
  const [page, setPage] = useState<BookingPage>(() => storedBooking(identity, "hours") ? "calls" : "intro");
  const menuButton = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const pendingRef = useRef(new Set(loadPending(identity)));
  const [menu, setMenu] = useState(false);
  const [popup, setPopup] = useState<Popup>("");
  const [selectedRequestId, setSelectedRequestId] = useState(requests[0].id);
  const [selectedCallId, setSelectedCallId] = useState("");
  const [menuPosition, setMenuPosition] = useState({ left: 0, top: 0 });
  const [declineOrigin, setDeclineOrigin] = useState<"detail" | "calls">("calls");
  const [reason, setReason] = useState("I’m not available then");
  const [note, setNote] = useState("");
  const [sendLink, setSendLink] = useState(true);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ text: string; undo?: boolean } | null>(null);
  const [undoDecline, setUndoDecline] = useState<string | null>(null);
  const [pendingIds, setPendingIds] = useState<string[]>(() => [...pendingRef.current]);
  const [calls, setCalls] = useState<UpcomingCall[]>(() => loadCalls(identity, origin));
  const [decisions, setDecisions] = useState<BookingDecision[]>(() => loadDecisions(identity));
  const [dismissals, setDismissals] = useState<Dismissals>(() => loadDismissals(identity));

  useEffect(() => { localStorage.setItem(bookingKey(identity, "calls"), JSON.stringify(calls)); }, [identity, calls]);
  useEffect(() => { localStorage.setItem(bookingKey(identity, "pending"), JSON.stringify(pendingIds)); }, [identity, pendingIds]);
  useEffect(() => { localStorage.setItem(bookingKey(identity, "decisions"), JSON.stringify(decisions)); }, [identity, decisions]);
  useEffect(() => { localStorage.setItem(bookingKey(identity, "dismissed"), JSON.stringify(dismissals)); }, [identity, dismissals]);
  useEffect(() => { if (!toast) return; const timer = window.setTimeout(() => setToast(null), 5000); return () => window.clearTimeout(timer); }, [toast]);
  useEffect(() => { if (!menu) return; const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") closeMenu(); }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [menu]);

  const request = requests.find(item => item.id === selectedRequestId) || requests[0];
  const call = calls.find(item => item.id === selectedCallId) || calls[0];
  const pending = requests.filter(item => pendingIds.includes(item.id));
  const nextCall = calls.find(item => item.id === "kabir-oct-5") || calls[0];
  const phase = nextCall ? phaseFor(nextCall.startsAt || 0, now, nextCall.minutes) : "ended";
  const showNotification = nextCall && ((phase === "join" && !dismissals.upcoming && (!dismissals.remindAt || now >= dismissals.remindAt)) || (phase === "live" && !dismissals.live));

  function notify(text: string) { setToast({ text }); }
  function closeMenu() { setMenu(false); menuButton.current?.focus(); }
  function restore() { requestAnimationFrame(() => { if (returnFocus.current?.isConnected) returnFocus.current.focus(); else document.querySelector<HTMLElement>('.booking-dashboard-head button, .booking-mobile-menu')?.focus(); }); }
  function closePopup() { setPopup(""); restore(); }
  function navigate(next: "intro" | "calls") { setMenu(false); if (page === "hours") window.dispatchEvent(new CustomEvent("leaveHours", { detail: next })); else setPage(next); }
  function openRequest(id: string, type: "detail" | "decline") { returnFocus.current = document.activeElement as HTMLElement; setSelectedRequestId(id); setReason("I’m not available then"); setNote(""); setSendLink(true); setDeclineOrigin("calls"); setPopup(type); }
  function openCall(id: string, type: "call" | "more" | "lobby", anchor?: DOMRect) {
    returnFocus.current = document.activeElement as HTMLElement;
    setSelectedCallId(id);
    if (type === "more" && anchor) {
      const left = Math.max(12, Math.min(anchor.right - 200, window.innerWidth - 212));
      const top = anchor.bottom + 8 + 49 > window.innerHeight ? Math.max(12, anchor.top - 57) : anchor.bottom + 8;
      setMenuPosition({ left, top });
    }
    setPopup(type);
  }
  function decide(id: string, yes: boolean) {
    if (!pendingRef.current.has(id) || busy) return;
    const chosen = requests.find(item => item.id === id);
    if (!chosen) return;
    pendingRef.current.delete(id);
    setPendingIds(ids => ids.filter(value => value !== id));
    setDecisions(items => [...items.filter(item => item.requestId !== id), { requestId: id, action: yes ? "accepted" : "declined", at: Date.now(), ...(!yes ? { reason, note, sendLink } : {}) }]);
    if (yes) {
      setCalls(items => items.some(item => item.id === id) ? items : [...items, { id: chosen.id, name: chosen.name, day: chosen.day, dayNumber: chosen.dayNumber, time: chosen.time, kind: chosen.kind, minutes: chosen.minutes, amount: chosen.amount, startsAt: origin + (id === "priya-oct-8" ? 3 : 4) * 86400000 }]);
      setToast({ text: "Booking accepted" });
    } else {
      setUndoDecline(id);
      setToast({ text: `Request declined · ${chosen.name.split(" ")[0]} is refunded ₹${chosen.amount}`, undo: true });
    }
    setBusy(false);
    closePopup();
  }
  function undo() {
    if (!undoDecline || pendingRef.current.has(undoDecline)) return;
    pendingRef.current.add(undoDecline);
    setPendingIds(ids => [...ids, undoDecline]);
    setDecisions(items => items.filter(item => item.requestId !== undoDecline));
    setUndoDecline(null);
    setToast({ text: "Request restored" });
  }
  function dismissNotification() { setDismissals(value => ({ ...value, [phase === "live" ? "live" : "upcoming"]: true })); }

  return <div className="booking-app">
    <BookingSidebar visible={menu} page={page} navigate={navigate} close={closeMenu} signOut={() => setPopup("Sign out")} notify={notify} />
    <main className="booking-main"><button ref={menuButton} className="booking-mobile-menu" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(value => !value)}><Menu /> Creators.app</button>
      {page === "intro" ? <BookingIntro setup={() => setPage("hours")} hoursDone={Boolean(storedBooking(identity, "hours"))} /> : page === "hours" ? <Availability identity={identity} exit={next => setPage(next || "calls")} toast={notify} /> : <BookingDashboard pending={pending} calls={calls} now={now} afterDecline={decisions.some(item => item.requestId === "priya-oct-8" && item.action === "declined")} availability={() => setPage("hours")} openRequest={openRequest} decide={decide} openCall={openCall} openMisc={setPopup} />}
    </main>
    {showNotification && <CallNotification call={nextCall} now={now} remindAt={dismissals.remindAt || 0} dismiss={dismissNotification} remind={() => setDismissals(value => ({ ...value, remindAt: now + 300000 }))} action={() => { setSelectedCallId(nextCall.id); setPopup("lobby"); }} />}
    {toast && <BookingToast text={toast.text} undo={toast.undo ? undo : undefined} />}
    {popup === "detail" && <BookingDetailsDrawer request={request} close={closePopup} decline={() => { setDeclineOrigin("detail"); setPopup("decline"); }} accept={() => decide(request.id, true)} />}
    {popup === "decline" && <DeclineBookingDialog request={request} reason={reason} setReason={setReason} note={note} setNote={setNote} sendLink={sendLink} setSendLink={setSendLink} close={() => declineOrigin === "detail" ? setPopup("detail") : closePopup()} confirm={() => { if (reason && !busy) { setBusy(true); decide(request.id, false); } }} busy={busy} />}
    {popup === "more" && call && <UpcomingCallMenu call={call} position={menuPosition} close={closePopup} cancel={() => setPopup("cancel")} />}
    {popup && !["detail", "decline", "more"].includes(popup) && <BookingModal label={popup === "Sign out" ? "Sign out" : popup} close={closePopup}><div className="booking-simple-dialog"><button className="plain" aria-label="Close" onClick={closePopup}><X /></button>{popup === "Sign out" ? <><h2>Sign out?</h2><button onClick={logout}>Sign out</button></> : popup === "Brands" || popup === "Past calls" ? <><h2>{popup}</h2><p>{popup === "Brands" ? "Zomato · Lenskart" : "No past calls yet."}</p></> : call && <><h2>{popup === "cancel" ? `Cancel ${call.name}’s call?` : call.name}</h2><p>{call.day} · {call.time} · {call.kind} · {call.minutes} min · ₹{call.amount}</p>{popup === "cancel" ? <div className="booking-simple-actions"><button onClick={closePopup}>Keep call</button><button className="dark" onClick={() => { setCalls(items => items.filter(item => item.id !== call.id)); closePopup(); notify("Call cancelled"); }}>Confirm cancellation</button></div> : <button onClick={() => { closePopup(); notify("Demo lobby · Video is offline"); }}>Open lobby</button>}</>}</div></BookingModal>}
  </div>;
}
