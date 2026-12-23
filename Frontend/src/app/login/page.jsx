"use client";

import { useState } from "react";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Icon } from "@/components/ui";

const DEMO_ACCOUNTS = [
  {
    role: "Customer",
    email: "customer@rydr.local",
    password: "Customer123!",
  },
  {
    role: "Driver",
    email: "driver@rydr.local",
    password: "Driver123!",
  },
  {
    role: "Admin",
    email: "admin@rydr.local",
    password: "Admin123!",
  },
];

export default function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function signIn(accountEmail, accountPassword) {
    setError("");
    setIsSubmitting(true);

    try {
      await login(accountEmail, accountPassword);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!email || !password) {
      setError("Enter both email and password.");
      return;
    }

    await signIn(email, password);
  }

  function handleDemoAccount(account) {
    setEmail(account.email);
    setPassword(account.password);
    signIn(account.email, account.password);
  }

  return (
    <main className="login-page">
      <section className="login-showcase">
        <div className="login-brand">
          <span className="brand-mark"><Icon name="route" size={22} /></span>
          <span>Rydr <small>Fleet OS</small></span>
        </div>
        <div className="showcase-copy">
          <span className="showcase-kicker">Unified fleet operations</span>
          <h2>Move every ride with confidence.</h2>
          <p>One calm workspace for bookings, dispatch, and fleet oversight.</p>
        </div>
        <div className="showcase-visual">
          <div className="route-line"><i /><i /><i /></div>
          <div className="showcase-stat"><span>Live fleet</span><strong>12 active</strong></div>
          <div className="showcase-stat second"><span>On-time</span><strong>98.4%</strong></div>
        </div>
        <div className="showcase-foot">Trusted operations · Built for every role</div>
      </section>
      <section className="login-panel">
        <div className="login-card">
          <span className="eyebrow">Secure workspace</span>
          <h1>Welcome back</h1>
          <p>Sign in to continue to your Rydr workspace.</p>
          <form onSubmit={handleSubmit} noValidate>
            <label htmlFor="email">Work email</label>
            <div className="input-wrap">
              <Icon name="users" size={18} />
              <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" placeholder="name@company.com" required />
            </div>
            <label htmlFor="password">Password</label>
            <div className="input-wrap">
              <Icon name="alert" size={18} />
              <input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" placeholder="Enter your password" required />
            </div>
            {error && <div className="form-error" role="alert">{error}</div>}
            <button className="primary-button" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Signing in…" : "Sign in"} <Icon name="arrow" size={18} />
            </button>
          </form>
          <div className="demo-divider"><span>Quick demo access</span></div>
          <div className="demo-account-list">
            {DEMO_ACCOUNTS.map((account) => (
              <button className="demo-account" type="button" key={account.role} onClick={() => handleDemoAccount(account)} disabled={isSubmitting}>
                <span className="demo-avatar">{account.role.charAt(0)}</span>
                <span><strong>{account.role} demo</strong><small>{account.email} · {account.password}</small></span>
                <Icon name="arrow" size={17} />
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
