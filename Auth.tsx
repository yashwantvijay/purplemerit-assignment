import { useState, useEffect, useRef } from "react";
import {
  ArrowLeft,
  Smartphone,
  Mail,
  Eye,
  EyeOff,
  User,
  Plus,
  AlertCircle,
  Image as ImageIcon,
} from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { FaApple } from "react-icons/fa";
import type { CreatorProfile } from "./website-types";
export default function Auth({ done, onProfileComplete, onClose }: { done: (identity?: string) => void; onProfileComplete: (profile: CreatorProfile) => void; onClose: () => void }) {
  const [step, setStep] = useState("email"),
    [email, setEmail] = useState(""),
    [phone, setPhone] = useState(""),
    [pass, setPassword] = useState(""),
    [show, setPasswordVisible] = useState(false),
    [err, setError] = useState(""),
    [code, setCode] = useState(""),
    [time, setResendSeconds] = useState(30),
    [first, setFirstName] = useState(""),
    [last, setLastName] = useState(""),
    [name, setUsername] = useState(""),
    [photo, setPhoto] = useState(""),
    [crop, setCropSource] = useState(""),
    [zoom, setZoom] = useState(1),
    [cropX, setCropX] = useState(0),
    [cropY, setCropY] = useState(0),
    [cropFailed, setCropFailed] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const uploadTriggerRef = useRef<HTMLButtonElement>(null);
  const cropDialogRef = useRef<HTMLDivElement>(null);
  const urlRef = useRef<string | null>(null);
  const cropImageRef = useRef<HTMLImageElement>(null);
  const otpRefs = useRef<Array<HTMLInputElement | null>>([]);
  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);
  useEffect(() => {
    if (crop) cropDialogRef.current?.focus();
  }, [crop, cropFailed]);
  useEffect(() => {
    if ((step === "otp" || step === "inbox") && time) {
      const id = setTimeout(() => setResendSeconds(time - 1), 1000);
      return () => clearTimeout(id);
    }
  }, [step, time]);
  function go(s: string) {
    setError("");
    setStep(s);
    if (s === "email" || s === "phone") setPassword("");
    setPasswordVisible(false);
    if (s === "otp") setCode("");
    setResendSeconds(30);
  }
  function closeCrop() {
    setCropSource("");
    setCropFailed(false);
    if (urlRef.current) { URL.revokeObjectURL(urlRef.current); urlRef.current = null; }
    uploadTriggerRef.current?.focus();
  }
  function selectPhoto(file?: File) {
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type) || file.size > 5242880) {
      setError("This file is too large. Please use a PNG or JPG under 5MB.");
      return;
    }
    setError("");
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    const url = URL.createObjectURL(file);
    urlRef.current = url;
    setCropSource(url);
    setCropFailed(false);
    setZoom(1);
    setCropX(0);
    setCropY(0);
  }
  const mobile = step === "phone",
    signup = step === "new",
    profile = step === "profile";
  function submit() {
    switch (step) {
      case "email":
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
          return setError("Please enter a valid email address.");
        return go(/^(new|signup)/i.test(email) ? "new" : "password");
      case "phone":
        return /^\d{10,15}$/.test(phone.replace(/[ +()-]/g, ""))
          ? go("otp")
          : setError("Enter a valid mobile number");
      case "password":
        return pass === "Creator@123"
          ? done(email.trim().toLowerCase())
          : setError("Incorrect password. Try again or reset it.");
      case "new":
        return /^(?=.*[a-zA-Z])(?=.*\d)(?=.*[^\w\s]).{8,}$/.test(pass)
          ? go("profile")
          : setError(
              "Password must be 8+ characters and include a letter, a number, and a symbol.",
            );
      case "otp":
        return code === "123456"
          ? go("profile")
          : setError("That code didn't match. Try again.");
      case "reset":
        return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
          ? go("inbox")
          : setError("Please enter a valid email address.");
      case "inbox":
        return go("password");
      case "profile":
        if (!/^[a-z0-9_.]{3,24}$/i.test(name))
          return setError("Use 3–24 letters, numbers, dots or underscores.");
        if (["admin", "aanya", "maya"].includes(name.toLowerCase()))
          return setError("This username is already taken.");
        if (!photo) return setError("A profile photo is required");
        return onProfileComplete({ firstName: first.trim(), lastName: last.trim(), username: name, photo });
      default:
        done(email.trim().toLowerCase() || phone.replace(/\D/g, ""));
    }
  }
    function next(label: string, ok = true) {
    return (
      <>
        <button className="dark next" disabled={!ok || (step === "new" && !!err) || (step === "profile" && !!err && !photo)}>
          {label}
        </button>
      </>
    );
  }
  const feedback = err && <p className="auth-error" id="auth-error" role="alert"><AlertCircle size={14} />{err}</p>;
  const back = (
    <button
      type="button"
      className="plain"
      aria-label="Back"
      onClick={() =>
        go(step === "otp" ? "phone" : step === "reset" ? "password" : "email")
      }
    >
      <ArrowLeft />
    </button>
  );
  return (
    <div className="auth" role="dialog" aria-label="Sign in or register" aria-modal="true" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }} onKeyDown={event => { if (event.key === "Escape" && !crop) onClose(); }}>
      <form
        className={"login " + step + (err ? " has-error" : "") + (photo ? " has-photo" : "") + (email && step === "email" ? " has-value" : "")}
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {mobile || step === "email" ? (
          <>
            <div className="mark" aria-hidden="true" />
            <center>
              <h2>Welcome to Creators.app</h2>
              <p>Please sign in or sign up below.</p>
            </center>
            <div className="between auth-method-row">
              <label htmlFor="auth-identity">{mobile ? "Mobile number" : "Email"}</label>
              <button
                type="button"
                className="plain"
                onClick={() => go(mobile ? "email" : "phone")}
              >
                {mobile ? <Mail /> : <Smartphone />}Use{" "}
                {mobile ? "Email" : "Mobile Number"}
              </button>
            </div>
            {mobile ? (
              <input
                id="auth-identity"
                type="tel"
                placeholder="+91 00000 00000"
                value={phone}
                aria-invalid={!!err}
                aria-describedby={err ? "auth-error" : undefined}
                onChange={(e) => { setPhone(e.target.value); setError(""); }}
              />
            ) : (
              <input
                id="auth-identity"
                placeholder="you@email.com"
                inputMode="email"
                value={email}
                aria-invalid={!!err}
                aria-describedby={err ? "auth-error" : undefined}
                onChange={(e) => { setEmail(e.target.value.trim()); setError(""); }}
              />
            )}
            {feedback}
            {next(
              mobile ? "Send Code" : "Continue with Email",
              !!(mobile ? phone : email),
            )}
            {!mobile && (
              <footer>
                {["Google", "Apple"].map((v, i) => (
                  <button key={v} type="button" onClick={() => go("profile")}>
                    {i ? <FaApple color="black" /> : <FcGoogle />} Sign in with{" "}
                    {v}
                  </button>
                ))}
              </footer>
            )}
            {mobile && <div className="phone-divider" aria-hidden="true" />}
          </>
        ) : profile ? (
          <>
            <center>
              <h1>Complete your profile</h1>
              <p>This is how fans will see you.</p>
            </center>
            <div className="upload-area">
              <button
                ref={uploadTriggerRef}
                type="button"
                className="photo"
                aria-label={photo ? "Replace profile photo" : "Upload profile photo"}
                aria-describedby={err.includes("photo") || err.includes("file") ? "auth-error" : undefined}
                aria-invalid={!!err && (err.includes("photo") || err.includes("file"))}
                style={{ backgroundImage: photo ? "url(" + photo + ")" : "" }}
                onClick={() => fileRef.current?.click()}
              >
                {!photo && <User size={36} />}
                {!photo && <Plus className="plus" />}
              </button>
              <input ref={fileRef} hidden type="file" accept="image/jpeg,image/png"
                onChange={(e) => { selectPhoto(e.target.files?.[0]); e.target.value = ""; }} />
              {photo && <button className="replace-photo plain" type="button" onClick={() => fileRef.current?.click()}>Replace Photo</button>}
              {(err.includes("photo") || err.includes("file") || err.includes("PNG")) && feedback}
            </div>
            <div className="row profile-name-row">
              <label>
                First Name
                <input
                  placeholder="First name"
                  value={first}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </label>
              <label>
                Last Name
                <input
                  placeholder="Last name"
                  value={last}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </label>
            </div>
            <label className="username-field">
              Username
              <input
                placeholder="Choose a username"
                value={name}
                aria-invalid={err.includes("username")}
                aria-describedby={err.includes("username") ? "auth-error" : undefined}
                onChange={(e) => { setUsername(e.target.value); if (err.includes("username")) setError(""); }}
              />
            </label>
            {err.includes("username") && <div className="username-feedback">{feedback}</div>}
            {err.includes("already taken") && (
              <div className="row username-suggestions">
                <span>Try:</span>
                {["aanya.kapoor", "aanya_k", "itsaanya"].map((v) => (
                  <button
                    key={v}
                    type="button"
                    className="plain"
                    onClick={() => {
                      setUsername(v);
                      setError("");
                    }}
                  >
                    {v}
                  </button>
                ))}
              </div>
            )}
            <center className="profile-url"><small>creators.app/{name || "username"}</small></center>
            {next("Continue", !!(first.trim() && last.trim() && name))}
            {crop && (
              <div className="overlay crop-overlay" onKeyDown={(event) => {
                if (event.key === "Escape") { event.preventDefault(); closeCrop(); }
                if (event.key === "Tab") {
                  const controls = cropDialogRef.current?.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled)');
                  if (!controls?.length) return;
                  const first = controls[0], last = controls[controls.length - 1];
                  if (event.shiftKey && (document.activeElement === first || document.activeElement === cropDialogRef.current)) { event.preventDefault(); last.focus(); }
                  else if (!event.shiftKey && (document.activeElement === last || document.activeElement === cropDialogRef.current)) { event.preventDefault(); first.focus(); }
                }
              }}>
                <div className="dialog crop-dialog" role="dialog" aria-modal="true" aria-labelledby="crop-heading" tabIndex={-1} ref={cropDialogRef}>
                  <h2 id="crop-heading">{cropFailed ? "Upload failed" : "Crop your photo"}</h2>
                  <p>{cropFailed ? "Check your connection and try again." : "For best results, use a PNG or JPG image at least 300 × 300px."}</p>
                  {cropFailed ? (
                    <div className="crop-failure" role="alert"><AlertCircle /><strong>Upload failed</strong><small>Check the image and try again.</small></div>
                  ) : (
                    <>
                      <div className="crop-preview" onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); event.currentTarget.dataset.startX = String(event.clientX - cropX); event.currentTarget.dataset.startY = String(event.clientY - cropY); }} onPointerMove={(event) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) { setCropX(event.clientX - Number(event.currentTarget.dataset.startX)); setCropY(event.clientY - Number(event.currentTarget.dataset.startY)); } }}>
                        <img ref={cropImageRef} id="crop" src={crop} alt="Selected profile photo for cropping" onError={() => setCropFailed(true)} style={{ transform: `translate(${cropX}px, ${cropY}px) scale(${zoom})` }} />
                        <span className="crop-ring" aria-hidden="true" />
                      </div>
                      <div className="crop-zoom"><ImageIcon size={16}/><input aria-label="Zoom photo" type="range" min="1" max="3" step=".05" value={zoom} onChange={(e) => setZoom(+e.target.value)} /><ImageIcon size={20}/></div>
                    </>
                  )}
                  <div className="crop-actions">
                    <button type="button" onClick={closeCrop}>Cancel</button>
                    <button type="button" className="dark" onClick={() => {
                      if (cropFailed) { closeCrop(); fileRef.current?.click(); return; }
                      const img = cropImageRef.current;
                      if (!img?.naturalWidth) { setCropFailed(true); return; }
                      const canvas = document.createElement("canvas");
                      canvas.width = canvas.height = 360;
                      const side = Math.min(img.naturalWidth, img.naturalHeight) / zoom;
                      const sourceX = Math.max(0, Math.min(img.naturalWidth - side, (img.naturalWidth - side) / 2 - cropX * side / 376));
                      const sourceY = Math.max(0, Math.min(img.naturalHeight - side, (img.naturalHeight - side) / 2 - cropY * side / 376));
                      try {
                        canvas.getContext("2d")!.drawImage(img, sourceX, sourceY, side, side, 0, 0, 360, 360);
                        setPhoto(canvas.toDataURL("image/png"));
                        closeCrop();
                      } catch { setCropFailed(true); }
                    }}>{cropFailed ? "Try Again" : "Save photo"}</button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            {back}
            {step === "otp" ? (
              <>
                <div>
                  <h2>Enter verification code</h2>
                  <p>We sent a 6-digit code to {phone}.</p>
                </div>
                <div className="digits">
                  {Array.from({ length: 6 }, (_, i) => (
                    <input
                      key={i}
                      ref={el => { otpRefs.current[i] = el; }}
                      aria-label={"Digit " + (i + 1)}
                      aria-invalid={!!err}
                      aria-describedby={err ? "auth-error" : undefined}
                      autoComplete="one-time-code"
                      inputMode="numeric"
                      value={code[i]?.trim() || ""}
                      onFocus={(e) => e.target.select()}
                      onPaste={(event) => {
                        const digits = event.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
                        if (!digits) return;
                        event.preventDefault();
                        setCode(digits.padEnd(6, " "));
                        setError("");
                        otpRefs.current[Math.min(digits.length, 5)]?.focus();
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Backspace" && !code[i]?.trim()) otpRefs.current[i-1]?.focus();
                        if (e.key === "ArrowLeft") otpRefs.current[i-1]?.focus();
                        if (e.key === "ArrowRight") otpRefs.current[i+1]?.focus();
                      }}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, "");
                        if (!digits && e.target.value) return;
                        if (digits.length >= 6) { setCode(digits.slice(0,6)); otpRefs.current[5]?.focus(); }
                        else { setCode(code.padEnd(6," ").slice(0,i) + (digits.slice(-1) || " ") + code.padEnd(6," ").slice(i+1)); if (digits) otpRefs.current[Math.min(i+1,5)]?.focus(); }
                        setError("");
                      }}
                    />
                  ))}
                </div>
                {feedback}
                <center>
                  <small>
                    Didn’t get a code?{" "}
                    <button
                      type="button"
                      className="plain"
                      onClick={() => go("otp")}
                      disabled={!!time}
                    >
                      Resend{" "}
                      {time ? "in 00:" + String(time).padStart(2, "0") : ""}
                    </button>
                  </small>
                </center>
                {next("Verify", /^\d{6}$/.test(code))}
              </>
            ) : step === "reset" || step === "inbox" ? (
              <>
                <div className="between soft email-chip">
                  {email}
                  <button
                    type="button"
                    className="plain"
                    onClick={() => go("email")}
                  >
                    Edit
                  </button>
                </div>
                {step === "reset" ? (
                  <>
                    <div>
                      <h2>Reset your password</h2>
                      <p>We'll send a reset link to the email above.</p>
                    </div>
                    {next("Send Reset Link")}
                  </>
                ) : (
                  <>
                    <div>
                      <h2>Check your inbox</h2>
                      <p>We've sent a password reset link to {email}.</p>
                    </div>
                    {next("Back to Log In")}
                    <center>
                      <small>
                        Didn't get it?{" "}
                        <button
                          type="button"
                          className="plain"
                          onClick={() => setResendSeconds(30)}
                          disabled={time > 0}
                        >
                          Resend link {time ? time + "s" : ""}
                        </button>
                      </small>
                    </center>
                  </>
                )}
                <small className="demo-note">Demo only · No email is sent.</small>
              </>
            ) : (
              <>
                <div className="between soft email-chip">
                  {email}
                  <button
                    type="button"
                    className="plain"
                    onClick={() => go("email")}
                  >
                    Edit
                  </button>
                </div>
                <div>
                  <h2>
                    {signup ? "Create a password" : "Enter your password"}
                  </h2>
                  <p>
                    {signup
                      ? "You’re creating a new Creators.app account."
                      : "Welcome back! Enter your password to continue."}
                  </p>
                </div>
                <div className="password-field">
                  <input
                    autoComplete="off"
                    aria-label={signup ? "Create a password" : "Enter your password"}
                    aria-invalid={!!err}
                    aria-describedby={err ? "auth-error" : undefined}
                    type={show ? "text" : "password"}
                    placeholder={
                      signup ? "Create a password" : "Enter your password"
                    }
                    value={pass}
                    onChange={(e) => { setPassword(e.target.value); setError(""); }}
                  />
                  <button
                    type="button"
                    aria-label="Toggle password visibility"
                    className="plain"
                    onClick={() => setPasswordVisible(!show)}
                  >
                    {show ? <EyeOff /> : <Eye />}
                  </button>
                </div>
                {signup ? (err ? feedback :
                  <small className="password-hint">
                    Use 8+ characters with a mix of letters, numbers & symbols.
                  </small>
                ) : (
                  <>
                  {feedback}
                  <button
                    className="plain forgot-link"
                    type="button"
                    onClick={() => go("reset")}
                  >
                    Forgot password?
                  </button>
                  </>
                )}
                {next(signup ? "Create Account" : "Log In", !!pass)}
              </>
            )}
          </>
        )}
      </form>
    </div>
  );
}
