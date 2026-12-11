import React, { useState } from "react";
import {
  Trees,
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";
import { DEFAULT_ADMIN, signIn } from "../lib/db";

export default function Login({ onSuccess, onExit }) {
  const [email, setEmail] = useState(DEFAULT_ADMIN.email);
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setBusy(true);
    try {
      const res = await signIn(email, password);
      if (!res.ok) setError(res.error);
      else onSuccess(res.session);
    } catch (err) {
      setError(err.message || "Sign in failed. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-screen">
      <aside className="login-aside">
        <div className="login-brand">
          <span className="brand-mark">
            <Trees size={24} />
          </span>
          <div>
            <b>COMMUNITY FOREST</b>
            <small>ECOTOURISM · CAMBODIA</small>
          </div>
        </div>
        <div className="login-aside-copy">
          <div className="eyebrow light">
            <span />
            ADMINISTRATION PORTAL
          </div>
          <h1>
            Care for the forest.
            <br />
            Manage the journey.
          </h1>
          <p>
            Bookings, destinations, gallery and visitor messages — all in one
            place, saved on this device.
          </p>
          <ul>
            <li>
              <ShieldCheck size={17} /> Password-protected access
            </li>
            <li>
              <ShieldCheck size={17} /> Real-time booking management
            </li>
            <li>
              <ShieldCheck size={17} /> Data stays in your browser
            </li>
          </ul>
        </div>
        <span className="login-aside-foot">© 2026 Community Forest Ecotourism</span>
      </aside>

      <main className="login-main">
        <button className="login-back" onClick={onExit}>
          <ArrowLeft size={16} /> Back to website
        </button>

        <form className="login-card" onSubmit={submit}>
          <div className="eyebrow">
            <span />
            SIGN IN
          </div>
          <h2>Administrator login</h2>
          <p className="login-sub">Sign in to manage your ecotourism website.</p>

          {error && (
            <div className="login-error" role="alert">
              <AlertCircle size={16} /> {error}
            </div>
          )}

          <label className="ui-field">
            <span className="ui-label">Email address</span>
            <span className="login-input">
              <Mail size={16} />
              <input
                type="email"
                value={email}
                autoComplete="username"
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </span>
          </label>

          <label className="ui-field">
            <span className="ui-label">Password</span>
            <span className="login-input">
              <Lock size={16} />
              <input
                type={show ? "text" : "password"}
                value={password}
                autoComplete="current-password"
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Your password"
              />
              <button
                type="button"
                className="login-eye"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </span>
          </label>

          <button className="btn btn-dark login-submit" type="submit" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
            {!busy && <ArrowRight size={16} />}
          </button>

          <div className="login-demo">
            <b>Demo credentials</b>
            <span>
              <code>{DEFAULT_ADMIN.email}</code>
              <code>{DEFAULT_ADMIN.password}</code>
            </span>
            <small>
              The account is created on this device at first sign-in. You can
              change the email and password later in Settings.
            </small>
          </div>
        </form>
      </main>
    </div>
  );
}
