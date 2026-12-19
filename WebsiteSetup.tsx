import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowUpRight, Check, CreditCard, Image as ImageIcon, Link2, LockKeyhole, Share2 } from 'lucide-react';
import type { CreatorProfile, WebsiteColor, WebsiteFont, WebsitePreferences } from './website-types';

const colors: { label: WebsiteColor; value: string }[] = [
  { label: 'Purple', value: '#592eff' },
  { label: 'Charcoal', value: '#000100' },
  { label: 'Orange', value: '#ff4d00' },
  { label: 'Red', value: '#e9281f' },
];
const fonts: { label: WebsiteFont; family: string }[] = [
  { label: 'Geist', family: 'var(--font-interface)' },
  { label: 'Figtree', family: 'var(--font-figtree)' },
  { label: 'DM Sans', family: 'var(--font-dm-sans)' },
  { label: 'Urbanist', family: 'var(--font-urbanist)' },
];
const demoProfile: CreatorProfile = { firstName: 'Maya', lastName: 'Chen', username: 'aanya', photo: '' };
const defaults: WebsitePreferences = { color: 'Purple', font: 'Geist', completed: false };

function readPreferences(): WebsitePreferences {
  try {
    const stored = JSON.parse(localStorage.getItem('pm-website-preferences') || 'null');
    return {
      color: colors.some(item => item.label === stored?.color) ? stored.color : defaults.color,
      font: fonts.some(item => item.label === stored?.font) ? stored.font : defaults.font,
      completed: Boolean(stored?.completed),
    };
  } catch { return defaults; }
}

interface SetupProps {
  profile?: CreatorProfile | null;
  onComplete: () => void;
  onSkip: () => void;
}

function CreatorProfileCard({ profile }: { profile: CreatorProfile }) {
  const [expanded, setExpanded] = useState(false);
  const [connected, setConnected] = useState(false);
  const biography = 'Yoga teacher & wellness coach · slow living advocate. Sharing what’s helping me build a life that feels good, one mindful step at a time';
  return (
    <div className="website-profile-card">
      <img className="website-profile-hero" src="/design/website/hero.jpg" alt="Yoga teacher at sunset" />
      <div className="website-profile-scrim" />
      <div className="website-profile-content">
        <img className="website-creator-photo" src={profile.photo || '/design/website/creator.jpg'} alt={`${profile.firstName} ${profile.lastName}`} />
        <strong>{profile.firstName} {profile.lastName} <Check size={10} aria-label="Verified" /></strong>
        <p>{biography}{expanded && ' — welcome to this space for everyday wellness.'} <button type="button" onClick={() => setExpanded(!expanded)}>{expanded ? 'see less' : 'see more'}</button></p>
        <div className="website-profile-actions">
          <button type="button" className="website-accent-button" onClick={() => setConnected(!connected)}>{connected ? 'Enquiry sent' : 'Send Enquiry'}</button>
          <button type="button" onClick={() => setConnected(!connected)}><Link2 size={10} />{connected ? 'Connected' : 'Connect'}</button>
        </div>
      </div>
    </div>
  );
}

function WebsiteHighlights() {
  const [selected, setSelected] = useState('');
  return <div className="website-highlights"><strong>Highlights</strong><div>{['Yoga','Recipes','Studio','Q&A','Travel','Tips'].map(label => <button type="button" key={label} aria-pressed={selected === label} onClick={() => setSelected(selected === label ? '' : label)}><span><ImageIcon size={12} /></span>{label}</button>)}</div></div>;
}

function WebsitePost({ kind, time, title, children, pinned = false }: { kind: string; time: string; title: string; children: React.ReactNode; pinned?: boolean }) {
  return <article className="website-post" data-kind={kind}><div className="website-post-meta">{pinned && <span>Pinned · </span>}{time}</div>{children}<p>{title}</p></article>;
}

function WebsiteFeed() {
  const [filter, setFilter] = useState<'All' | 'Members Only' | 'Public'>('All');
  const [readMore, setReadMore] = useState(false);
  return <div className="website-feed">
    <div className="website-filters" aria-label="Filter posts">{(['All','Members Only','Public'] as const).map(label => <button key={label} type="button" aria-pressed={filter === label} onClick={() => setFilter(label)}>{label}</button>)}</div>
    <strong className="website-recent">Recent</strong>
    {filter !== 'Members Only' && <>
      <WebsitePost kind="public" pinned time="1h ago" title="Sunday market haul + what’s in my studio bag this week"><div className="website-media-grid"><span><ImageIcon size={14}/></span><span><ImageIcon size={12}/></span><span><ImageIcon size={12}/></span><span><ImageIcon size={12}/></span><span className="website-more-images">+3</span></div></WebsitePost>
      <WebsitePost kind="public" time="2h ago" title=""><p className="website-text-post">Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students’ bodies, rest is a practice not a reward, and the...{readMore && ' journey is yours to shape.'}</p><button className="website-see-more" type="button" onClick={() => setReadMore(!readMore)}>{readMore ? 'see less' : 'see more'}</button></WebsitePost>
      <WebsitePost kind="public" time="5h ago" title="Studio shoot"><div className="website-media-grid website-media-three"><span><ImageIcon size={14}/></span><span><ImageIcon size={12}/></span><span><ImageIcon size={12}/></span></div></WebsitePost>
      <WebsitePost kind="public" time="18h ago" title="Quick tip: reset your breath before a hard set"><div className="website-reel"><span>▶</span><small>0:48</small></div></WebsitePost>
    </>}
    {(filter === 'All' || filter === 'Members Only') && <WebsitePost kind="members" time="20h ago" title="Members only: the full slow morning practice"><div className="website-members-media"><LockKeyhole size={15}/><span>Members Only</span></div></WebsitePost>}
    {filter !== 'Members Only' && <>
      <WebsitePost kind="public" time="4d ago" title="Voice note: staying consistent when motivation dips"><div className="website-audio"><span>▶</span><div className="website-wave" />1:12</div></WebsitePost>
      <WebsitePost kind="public" time="6d ago" title="Morning routine flatlay"><img className="website-post-image" src="/design/website/media-one.jpg" alt="Morning routine flatlay" /></WebsitePost>
      <WebsitePost kind="public" time="1w ago" title="A quiet morning ritual"><img className="website-post-image" src="/design/website/media-two.jpg" alt="Cup of coffee by a window" /></WebsitePost>
    </>}
  </div>;
}

function WebsiteSidebar() {
  const [reminded, setReminded] = useState(false);
  const [subscription, setSubscription] = useState('');
  return <div className="website-sidebar">
    <div className="website-event"><span>● &nbsp; UPCOMING EVENT</span><strong>Live Q&A: Building a<br/>Slow Morning Routine</strong><small>Sun, Aug 24 · 7:00 PM</small><button type="button" onClick={() => setReminded(!reminded)}>{reminded ? 'Reminder set' : 'Set Reminder'}</button></div>
    <div className="website-carousel-dots" aria-hidden="true"><i/><i/><i/></div>
    <div className="website-subscriptions"><div className="website-subscriptions-heading"><strong>Subscriptions</strong><button type="button" onClick={() => setSubscription('Community')}>View all ›</button></div>{[{name:'Community',description:'Community posts & Lives'},{name:'Inner Circle',description:'Everything + 1:1 access'}].map(plan => <div className="website-plan" key={plan.name}><strong>{plan.name}</strong><small>{plan.name === 'Community' ? '₹299 / mo' : '₹699 / mo'}</small><p>{plan.description}</p><button type="button" className="website-accent-button" onClick={() => setSubscription(subscription === plan.name ? '' : plan.name)}>{subscription === plan.name ? 'Selected' : 'Subscribe'}</button></div>)}</div>
  </div>;
}

function WebsitePreview({ profile, color, font, scale }: { profile: CreatorProfile; color: string; font: string; scale: number }) {
  const [tab, setTab] = useState<'Home' | 'Exclusive'>('Home');
  const [shared, setShared] = useState(false);
  const style = { '--site-accent': color, '--preview-font': font, zoom: scale } as CSSProperties;
  return <div className="website-chrome" style={style}>
    <div className="website-chrome-bar"><div className="website-window-dots"><i/><i/><i/></div><span>creators.app/{profile.username}</span></div>
    <div className="website-scroll" tabIndex={0} aria-label="Website preview, scroll for more content">
      <div className="website-site">
        <nav className="website-site-nav" aria-label="Preview navigation"><div><button type="button" className={tab === 'Home' ? 'active' : ''} onClick={() => setTab('Home')}>Home</button><button type="button" className={tab === 'Exclusive' ? 'active' : ''} onClick={() => setTab('Exclusive')}>Exclusive</button></div><div><button type="button" onClick={() => setTab('Exclusive')}>Log In</button><button type="button" className="website-accent-button" onClick={() => setTab('Exclusive')}>Join</button><button type="button" className="website-share" aria-label={shared ? 'Link copied' : 'Share website'} onClick={async () => { try { await navigator.clipboard?.writeText(`creators.app/${profile.username}`); } catch { /* local preview */ } setShared(true); }}><Share2 size={12}/></button></div></nav>
        <div className="website-site-columns"><div><CreatorProfileCard profile={profile}/><WebsiteHighlights/></div><WebsiteFeed/><WebsiteSidebar/></div>
        <footer className="website-site-footer"><span>© 2026 {profile.firstName} {profile.lastName} · creators.app/{profile.username}</span><span>Home &nbsp; Exclusive &nbsp; Privacy</span></footer>
      </div>
    </div>
  </div>;
}

function ThemeSelector({ color, onChange }: { color: WebsiteColor; onChange: (color: WebsiteColor) => void }) {
  return <div className="website-themes" role="group" aria-label="Color theme">{colors.map(option => <button key={option.label} type="button" className={color === option.label ? 'selected' : ''} aria-pressed={color === option.label} aria-label={`${option.label} theme`} onClick={() => onChange(option.label)}><span className="website-color-ring"><span style={{ background: option.value }}/></span><small>{option.label}</small></button>)}</div>;
}

function FontSelector({ font, onChange }: { font: WebsiteFont; onChange: (font: WebsiteFont) => void }) {
  return <div className="website-fonts" role="group" aria-label="Website font">{fonts.map(option => <button key={option.label} type="button" className={font === option.label ? 'selected' : ''} aria-pressed={font === option.label} onClick={() => onChange(option.label)}><span style={{ fontFamily: option.family }}>Aa</span><strong>{option.label}</strong></button>)}</div>;
}

export default function WebsiteSetup({ profile, onComplete, onSkip }: SetupProps) {
  const creator = profile || demoProfile;
  const [preferences, setPreferences] = useState<WebsitePreferences>(readPreferences);
  const [scale, setScale] = useState(1);
  useEffect(() => { const update = () => setScale(Math.min(1, (window.innerWidth - 32) / 800)); update(); window.addEventListener('resize', update); return () => window.removeEventListener('resize', update); }, []);
  useEffect(() => { localStorage.setItem('pm-website-preferences', JSON.stringify(preferences)); }, [preferences]);
  const selectedColor = colors.find(item => item.label === preferences.color)?.value || colors[0].value;
  const selectedFont = fonts.find(item => item.label === preferences.font)?.family || fonts[0].family;
  const finish = (complete: boolean) => { localStorage.setItem('pm-website-preferences', JSON.stringify({ ...preferences, completed: complete })); if (complete) onComplete(); else onSkip(); };
  return <div className="website-setup" data-screen="website-setup">
    <h1>Here's your website</h1>
    <p className="website-setup-intro">Preview and customize the look — you can always change this later.</p>
    <div className="website-preview-position"><WebsitePreview profile={creator} color={selectedColor} font={selectedFont} scale={scale}/></div>
    <section className="website-customize" aria-labelledby="website-customize-title"><h2 id="website-customize-title">Make it yours</h2><p>Pick a look for your site. You can change this anytime.</p><h3>Color</h3><ThemeSelector color={preferences.color} onChange={color => setPreferences(current => ({ ...current, color }))}/><h3>Font</h3><FontSelector font={preferences.font} onChange={font => setPreferences(current => ({ ...current, font }))}/></section>
    <section className="website-benefits" aria-label="Website benefits"><div><ImageIcon size={19}/><span>Post exclusive content for your subscribers</span></div><div><CreditCard size={19}/><span>Sell memberships &amp; one-off unlocks</span></div><div><Link2 size={19}/><span>Replace every other bio link with this one</span></div></section>
    <div className="website-setup-actions"><button type="button" className="website-complete" onClick={() => finish(true)}>Complete Building the Website <ArrowUpRight size={18}/></button><button type="button" className="website-skip" onClick={() => finish(false)}>Skip to Dashboard</button></div>
  </div>;
}
