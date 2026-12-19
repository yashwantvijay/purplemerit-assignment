import { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/geist";
import "@fontsource-variable/inter";
import "@fontsource-variable/manrope";
import "@fontsource-variable/figtree";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/urbanist";
import "./design-tokens.css";
import "./style.css";
import "./auth.css";
import "./landing.css";
import "./website.css";
import "./booking.css";
import "./booking-interactions.css";
import Auth from "./Auth";
import Bookings from "./Bookings";
import LandingPage from "./LandingPage";
import WebsiteSetup from "./WebsiteSetup";
import type { CreatorProfile } from "./website-types";

type Screen = "landing" | "auth" | "setup" | "bookings";
function screenFromPath(): Screen {
  if (sessionStorage.signed === "yes") return "bookings";
  if (location.pathname === "/auth") return "auth";
  if (location.pathname === "/setup") return "setup";
  return "landing";
}
function savedProfile(): CreatorProfile | null {
  try {
    const value = JSON.parse(localStorage.getItem("pm-creator-profile") || "null");
    return value && typeof value.username === "string" ? value : null;
  } catch { return null; }
}
function App() {
  const [screen, setScreen] = useState<Screen>(screenFromPath);
  const [identity, setIdentity] = useState(() => sessionStorage.pmIdentity || "demo@example.com");
  const [profile, setProfile] = useState<CreatorProfile | null>(savedProfile);
  const authTrigger = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const onBack = () => setScreen(screenFromPath());
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, []);
  function navigate(next: Screen) {
    const path = next === "landing" ? "/" : next === "bookings" ? "/bookings" : next === "setup" ? "/setup" : "/auth";
    history.pushState({}, "", path);
    setScreen(next);
  }
  function finish(nextIdentity?: string) { const user = nextIdentity || sessionStorage.pmIdentity || profile?.username || "demo@example.com"; sessionStorage.pmIdentity = user; setIdentity(user); sessionStorage.signed = "yes"; navigate("bookings"); }
  function closeAuth() {
    navigate("landing");
    requestAnimationFrame(() => authTrigger.current?.focus());
  }
  if (screen === "bookings") return <Bookings key={identity} identity={identity} logout={() => { sessionStorage.signed = ""; sessionStorage.removeItem("pmIdentity"); navigate("landing"); }} />;
  return <>
    {screen !== "setup" && <LandingPage onSignIn={trigger => { authTrigger.current = trigger; navigate("auth"); }} onJoin={trigger => { authTrigger.current = trigger; navigate("auth"); }} />}
    {(screen === "auth" || screen === "setup") && <div style={screen === "setup" ? { display: "none" } : undefined}><Auth done={finish} onClose={closeAuth} onProfileComplete={nextProfile => { setProfile(nextProfile); sessionStorage.pmIdentity = nextProfile.username; localStorage.setItem("pm-creator-profile", JSON.stringify(nextProfile)); navigate("setup"); }} /></div>}
    {screen === "setup" && <WebsiteSetup profile={profile} onComplete={finish} onSkip={finish} />}
  </>;
}
createRoot(document.getElementById("root")!).render(<App />);
