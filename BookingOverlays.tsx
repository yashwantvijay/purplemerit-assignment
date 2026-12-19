import { useEffect, useRef, type ReactNode } from "react";
import { CalendarDays, Check, Clock3, Phone, Video, Wallet, X } from "lucide-react";
import { type BookingRequest, type UpcomingCall } from "./booking-data";
import { phaseFor } from "./useCallClock";

export function BookingModal({ children, label, close, drawer = false }: { children: ReactNode; label: string; close: () => void; drawer?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    const priorOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusable = () => [...(ref.current?.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex="0"]') || [])];
    focusable()[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { event.preventDefault(); closeRef.current(); }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items.length) return;
      if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items.at(-1)?.focus(); }
      else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0].focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = priorOverflow; document.removeEventListener("keydown", onKey); };
  }, []);
  return <div className={`booking-modal-scrim${drawer ? " booking-drawer-scrim" : ""}`} onMouseDown={event => { if (event.target === event.currentTarget) close(); }}><div ref={ref} className={drawer ? "booking-details" : "booking-decline"} role="dialog" aria-modal="true" aria-label={label}>{children}</div></div>;
}

export function BookingDetailsDrawer({ request, close, decline, accept }: { request: BookingRequest; close: () => void; decline: () => void; accept: () => void }) {
  const KindIcon = request.kind === "Video" ? Video : Phone;
  return <BookingModal drawer label={`${request.name} request details`} close={close}><div className="booking-details-scroll"><div className="booking-details-head"><div className="booking-details-avatar" aria-hidden="true">{request.name.charAt(0)}</div><div className="booking-details-identity"><h2>{request.name}</h2><p>{request.handle} · {request.name === "Priya Sharma" ? "Fan since Aug 2026" : "Fan since Sep 2026"}</p><div className="booking-details-badges"><span>{request.history}</span><span><Clock3 /> Respond in {request.responseHours}h</span></div></div><button className="booking-details-close plain" aria-label="Close" onClick={close}><X /></button></div><div className="booking-details-rule" /><div className="booking-details-rows"><div className="booking-detail-row"><span className="booking-detail-icon"><KindIcon /></span><div><small>Call</small><strong>{request.kind} call · {request.minutes} min</strong></div></div><div className="booking-detail-row"><span className="booking-detail-icon"><CalendarDays /></span><div><small>When</small><strong>{request.date} IST</strong>{request.id === "priya-oct-8" && <p>1 other request for this time — the first one you accept gets the slot</p>}</div></div><div className="booking-detail-row"><span className="booking-detail-icon"><Wallet /></span><div><small>Payment</small><strong>₹{request.amount} paid</strong><p>Held safely until you accept. Refunded to {request.name.split(" ")[0]} automatically if you decline.</p></div></div></div><div className="booking-details-message"><small>Message from {request.name.split(" ")[0]}</small><p>“{request.message}”</p></div></div><div className="booking-details-footer"><button onClick={decline}>Decline</button><button className="dark" onClick={accept}>Accept</button></div></BookingModal>;
}

const reasons = ["I’m not available then", "Not something I offer", "Fully booked this week", "Other"];
export function DeclineBookingDialog({ request, reason, setReason, note, setNote, sendLink, setSendLink, close, confirm, busy }: { request: BookingRequest; reason: string; setReason: (value: string) => void; note: string; setNote: (value: string) => void; sendLink: boolean; setSendLink: (value: boolean) => void; close: () => void; confirm: () => void; busy: boolean }) {
  return <BookingModal label={`Decline ${request.name.split(" ")[0]}’s request?`} close={close}><div className="booking-decline-head"><h2>Decline {request.name.split(" ")[0]}’s request?</h2><p>{request.date.split(" · ")[0]} · {request.time.split(" –")[0]} {request.time.endsWith("AM") ? "AM" : "PM"} · {request.kind} · {request.minutes} min · ₹{request.amount}</p><button className="plain" aria-label="Close" onClick={close}><X /></button></div><fieldset className="booking-reason"><legend>Reason</legend><div className="booking-reason-options">{reasons.map(value => <label key={value} className={reason === value ? "selected" : ""}><input type="radio" name="booking-decline-reason" value={value} checked={reason === value} onChange={() => setReason(value)} />{value}</label>)}</div></fieldset><div className="booking-decline-message"><label htmlFor="booking-decline-note">Message for {request.name.split(" ")[0]} <span>(optional)</span></label><p>{request.name.split(" ")[0]} will see this. A short note on why helps.</p><div className="booking-decline-textbox"><textarea id="booking-decline-note" maxLength={300} value={note} onChange={event => setNote(event.target.value)} placeholder={`e.g. “So sorry ${request.name.split(" ")[0]}, I’m travelling that day — would love to chat another time!”`} /><small>{note.length} / 300</small></div></div><label className="booking-send-link"><input type="checkbox" checked={sendLink} onChange={event => setSendLink(event.target.checked)} /><span>Send my booking link so {request.name.split(" ")[0]} can pick another time<small>They’ll see your open times for the next 30 days.</small></span></label><div className="booking-refund"><Wallet /> <span>{request.name.split(" ")[0]} gets the ₹{request.amount} back automatically. The slot opens up for others.</span></div><div className="booking-decline-actions"><button onClick={close}>Cancel</button><button className="booking-decline-submit" disabled={!reason || busy} onClick={confirm}>Decline request</button></div></BookingModal>;
}

export function BookingToast({ text, undo }: { text: string; undo?: () => void }) {
  return <div className={`booking-toast${undo ? " refund" : ""}${text.startsWith("Availability saved") ? " availability-saved" : ""}`} role="status"><Check /><span>{text}</span>{undo && <button onClick={undo}>Undo</button>}</div>;
}

export function UpcomingCallMenu({ call, position, close, cancel }: { call: UpcomingCall; position: { left: number; top: number }; close: () => void; cancel: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(close); closeRef.current = close;
  useEffect(() => { ref.current?.querySelector<HTMLButtonElement>('button')?.focus(); const onKey=(event: KeyboardEvent) => { if (event.key === "Escape") closeRef.current(); }; const onPointer=(event: PointerEvent) => { if (ref.current && !ref.current.contains(event.target as Node) && !(event.target as Element).closest('.booking-call-more')) closeRef.current(); }; document.addEventListener('keydown',onKey); document.addEventListener('pointerdown',onPointer); return ()=>{document.removeEventListener('keydown',onKey);document.removeEventListener('pointerdown',onPointer);}; }, []);
  return <div ref={ref} className="booking-more-menu" role="menu" aria-label={`More actions for ${call.name}`} style={{ left: position.left, top: position.top }}><button role="menuitem" onClick={cancel}>Cancel call</button></div>;
}

export function CallNotification({ call, now, remindAt, dismiss, remind, action }: { call: UpcomingCall; now: number; remindAt: number; dismiss: () => void; remind: () => void; action: () => void }) {
  const phase = phaseFor(call.startsAt || 0, now, call.minutes);
  const live = phase === "live";
  return <div className={`booking-call-notification${live ? " live" : ""}`} role="status" aria-live={live ? "assertive" : "polite"}><div className="booking-notification-top"><div className="booking-notification-avatar">{call.name.charAt(0)}</div><div className="booking-notification-copy"><strong>{live ? <><i /> LIVE NOW</> : "STARTS IN 10 MIN"}</strong><h2>{live ? `${call.name.split(" ")[0]} is waiting — your call has started` : `Your call with ${call.name.split(" ")[0]} is coming up`}</h2><p>{call.name} · {call.kind} · {call.minutes} min</p></div><button className="plain" aria-label="Dismiss call notification" onClick={dismiss}><X /></button></div><div className="booking-notification-actions"><button onClick={live ? dismiss : remind}>{live ? "Dismiss" : remindAt > now ? "Reminder set" : "Remind me in 5 min"}</button><button className="dark" onClick={action}><Video /> {live ? "Join now" : "Open lobby"}</button></div></div>;
}
