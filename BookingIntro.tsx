import { ArrowUpRight, CalendarDays, Handshake, Video } from "lucide-react";

function BookingHero({ setup }: { setup: () => void }) {
  return <article className="booking-hero" aria-labelledby="booking-hero-title">
    <div className="booking-hero-copy"><div className="booking-hero-kicker">BOOKINGS · 1:1 CALLS</div><h2 id="booking-hero-title">Get paid for your time,<br />and let brands come to you</h2><p>Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.</p><button onClick={setup}>Set up bookings <ArrowUpRight /></button><small>Takes about 3 minutes. Nothing goes live until you share your link.</small></div>
    <div className="booking-hero-art" aria-hidden="true"><span className="booking-orbit booking-orbit-one" /><span className="booking-orbit booking-orbit-two" /><span className="booking-orbit booking-orbit-three" /><div className="booking-art-card"><div className="booking-art-person"><span className="booking-art-avatar">P</span><span><strong>Priya Sharma</strong><small><Video /> Video · 30 min · Thu 4:00 PM</small></span><b>₹1,500</b></div><div className="booking-art-actions"><span>Decline</span><span>Accept</span></div></div><div className="booking-art-notice"><Handshake /> Nike wants a collab call</div></div>
  </article>;
}

function BookingSetupSteps({ setup, hoursDone }: { setup: () => void; hoursDone: boolean }) {
  return <section className="booking-steps" aria-labelledby="booking-steps-title"><div className="booking-steps-head"><h2 id="booking-steps-title">GET STARTED · 2 STEPS + 2 OPTIONAL</h2><div className="booking-steps-status"><div className="booking-progress" aria-label={`${hoursDone ? 1 : 0} of 2 done`}><span className={hoursDone ? "complete" : ""} /><span /></div><span>{hoursDone ? 1 : 0} of 2 done</span></div></div><div className="booking-step-columns"><section className="booking-step"><span className="booking-step-number">1</span><h3>Set your hours &amp; prices</h3><p>Pick when people can book you and what each call costs — all on one page.</p><button className="dark" onClick={setup}><CalendarDays /> Set hours &amp; prices</button></section><section className="booking-step"><span className="booking-step-number">2</span><h3>Let AI take brand calls <span className="booking-optional">Optional</span></h3><p>Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p></section></div></section>;
}

export default function BookingIntro({ setup, hoursDone }: { setup: () => void; hoursDone: boolean }) {
  return <div className="booking-intro"><header className="booking-intro-head"><h1>Bookings</h1><p>Get booked for 1:1 calls by fans and brands.</p></header><BookingHero setup={setup} /><BookingSetupSteps setup={setup} hoursDone={hoursDone} /></div>;
}
