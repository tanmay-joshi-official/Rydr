"use client";

import Link from "next/link";
import { useAuth, roleLabel } from "@/context/AuthContext";
import { getRoleHome } from "@/lib/auth";

export function DashboardShell({ children }) {
  const { auth, logout } = useAuth();

  if (!auth) return null;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="brand" href={getRoleHome(auth.user.role)}>
          Rydr
        </Link>
        <nav aria-label="Main navigation">
          <Link href={getRoleHome(auth.user.role)}>Overview</Link>
        </nav>
        <div className="user-card">
          <strong>{auth.user.name}</strong>
          <span>{roleLabel(auth.user.role)}</span>
          <button type="button" onClick={logout}>
            Sign out
          </button>
        </div>
      </aside>
      <main className="main-content">{children}</main>
    </div>
  );
}
