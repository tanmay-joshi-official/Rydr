"use client";

import { useState } from "react";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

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
      <section className="login-card">
        <span className="eyebrow">Rydr platform</span>
        <h1>Welcome back</h1>
        <p>Sign in to open your role-aware workspace.</p>
        <form onSubmit={handleSubmit} noValidate>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />
          {error && <div className="form-error" role="alert">{error}</div>}
          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <div className="demo-accounts">
          <div className="demo-accounts-heading">
            <strong>Demo accounts</strong>
            <span>Click an account to sign in instantly.</span>
          </div>
          <div className="demo-account-list">
            {DEMO_ACCOUNTS.map((account) => (
              <button
                className="demo-account"
                type="button"
                key={account.role}
                onClick={() => handleDemoAccount(account)}
                disabled={isSubmitting}
              >
                <span className="demo-account-role">{account.role}</span>
                <span className="demo-account-credential">
                  <span>Email</span>
                  <strong>{account.email}</strong>
                </span>
                <span className="demo-account-credential">
                  <span>Password</span>
                  <strong>{account.password}</strong>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
