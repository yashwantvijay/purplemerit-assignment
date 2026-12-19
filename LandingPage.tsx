interface LandingPageProps {
  onSignIn: (trigger: HTMLElement) => void;
  onJoin: (trigger: HTMLElement) => void;
}

export default function LandingPage({ onSignIn, onJoin }: LandingPageProps) {
  return (
    <div className="landing-page" id="landing-top">
      <header className="landing-nav">
        <a className="landing-logo" href="#landing-top" aria-label="Home" />
        <nav className="landing-links" aria-label="Main navigation">
          <a href="#landing-top">Nav 1</a>
          <a href="#landing-hero">Nav 2</a>
          <a href="#landing-actions">Nav 3</a>
          <a href="#landing-media">Nav 4</a>
        </nav>
        <div className="landing-account">
          <button className="landing-sign-in" type="button" onClick={event => onSignIn(event.currentTarget)}>Sign In</button>
          <button className="landing-join" type="button" onClick={event => onJoin(event.currentTarget)}>Join as a Creator</button>
        </div>
      </header>
      <section className="landing-hero" id="landing-hero" aria-labelledby="landing-title">
        <p className="landing-eyebrow">PLACEHOLDER EYEBROW TEXT</p>
        <h1 id="landing-title">Lo-Fi Dummy Headline Goes Here</h1>
        <p className="landing-description">Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is finalized.</p>
        <div className="landing-actions" id="landing-actions">
          <button type="button" className="landing-primary" onClick={event => onJoin(event.currentTarget)}>Get Started</button>
          <a className="landing-secondary" href="#landing-media">Learn More</a>
        </div>
        <div className="landing-media" id="landing-media" role="img" aria-label="Image placeholder">IMAGE PLACEHOLDER</div>
      </section>
    </div>
  );
}
