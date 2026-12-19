import { BookOpen, CalendarDays, ChartColumnIncreasing, ChevronRight, ChevronsUpDown, Handshake, House, Images, MessageCircleMore, Wallet, X, Zap } from "lucide-react";

const groups = [
  { label: "OVERVIEW", items: [{ label: "Home", icon: House, target: "intro" }, { label: "Bookings", icon: CalendarDays, target: "calls" }, { label: "Messages", icon: MessageCircleMore }, { label: "Analytics", icon: ChartColumnIncreasing }] },
  { label: "MAIN", items: [{ label: "Brands & Work", icon: Handshake, count: 3 }, { label: "DM Automation", icon: Zap }, { label: "Scheduling Posts", icon: Images }] },
  { label: "MORE", items: [{ label: "Wallet & Earnings", icon: Wallet }, { label: "Learn & Earn", icon: BookOpen }] },
] as const;

export default function BookingSidebar({ visible, page, navigate, close, signOut, notify }: {
  visible: boolean;
  page: "intro" | "calls" | "hours";
  navigate: (page: "intro" | "calls") => void;
  close: () => void;
  signOut: () => void;
  notify: (message: string) => void;
}) {
  return <>
    {visible && <button className="booking-sidebar-scrim" aria-label="Close navigation" onClick={close} />}
    <aside className={`booking-sidebar${visible ? " visible" : ""}`} aria-label="Booking navigation">
      <div className="booking-sidebar-scroll">
        <div className="booking-brand"><span className="booking-brand-mark" aria-hidden="true" /> <strong>Creators.app</strong><button className="booking-sidebar-close" aria-label="Close navigation" onClick={close}><X /></button></div>
        <div className="booking-site-group"><div className="booking-section-label">YOUR WEBSITE</div><button className="booking-site" onClick={() => navigate("intro")}><span className="booking-initials">AK</span><span>creators.app/aanya</span><ChevronRight /></button></div>
        <nav>
          {groups.map(group => <section className="booking-nav-group" key={group.label} aria-label={group.label}>
            <div className="booking-section-label">{group.label}</div>
            {group.items.map(item => {
              const Icon = item.icon;
              const target = "target" in item ? item.target : undefined;
              const active = item.label === "Bookings";
              return <button key={item.label} className={`booking-nav-row${active ? " active" : ""}`} aria-current={active ? "page" : undefined} onClick={() => target ? navigate(target) : notify(`${item.label} is outside this demo`)}><Icon strokeWidth={1.8} /><span>{item.label}</span>{"count" in item && <em>{item.count}</em>}</button>;
            })}
          </section>)}
        </nav>
      </div>
      <button className="booking-account" onClick={signOut} aria-label="Account options for Karina Dang"><span className="booking-initials">KD</span><span className="booking-account-copy"><strong>Karina Dang</strong><small>karinadang.design@gmail.com</small></span><ChevronsUpDown /></button>
    </aside>
  </>;
}
