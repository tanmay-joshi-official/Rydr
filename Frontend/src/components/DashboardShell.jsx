"use client";

import { useState } from "react";
import Link from "next/link";
import { useAuth, roleLabel } from "@/context/AuthContext";
import { getRoleHome } from "@/lib/auth";
import { Icon } from "./ui";

export function DashboardShell({ children }) {
  const { auth, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  if (!auth) return null;

  return (
    <div className={`app-shell ${menuOpen ? "nav-open" : ""}`}>
      <aside className="sidebar">
        <div className="sidebar-top">
          <Link className="brand" href={getRoleHome(auth.user.role)}>
            <span className="brand-mark"><Icon name="route" size={20} /></span>
            <span>Rydr <small>Fleet OS</small></span>
          </Link>
          <button className="nav-close" type="button" onClick={() => setMenuOpen(false)} aria-label="Close navigation">
            <Icon name="close" />
          </button>
        </div>
        <div className="workspace-label">Workspace</div>
        <nav aria-label="Main navigation">
          <Link className="nav-item active" href={getRoleHome(auth.user.role)}>
            <Icon name={auth.user.role === "ADMIN" ? "chart" : auth.user.role === "DRIVER" ? "ride" : "calendar"} />
            <span>{auth.user.role === "ADMIN" ? "Operations overview" : auth.user.role === "DRIVER" ? "Ride queue" : "My rides"}</span>
          </Link>
        </nav>
        <div className="sidebar-footer">
          <div className="system-status"><i /> All systems operational</div>
          <div className="user-card">
            <span className="avatar">{auth.user.name.charAt(0)}</span>
            <div><strong>{auth.user.name}</strong><span>{roleLabel(auth.user.role)}</span></div>
            <button type="button" onClick={logout} aria-label="Sign out"><Icon name="logout" size={18} /></button>
          </div>
        </div>
      </aside>
      {menuOpen && <button className="nav-backdrop" type="button" onClick={() => setMenuOpen(false)} aria-label="Close navigation" />}
      <main className="main-content">
        <header className="topbar">
          <button className="menu-button" type="button" onClick={() => setMenuOpen(true)} aria-label="Open navigation">
            <Icon name="menu" />
          </button>
          <div className="topbar-context">
            <span>Rydr Operations</span>
            <strong>{roleLabel(auth.user.role)} workspace</strong>
          </div>
          <div className="topbar-status"><i /> Live</div>
        </header>
        <div className="content-wrap">{children}</div>
      </main>
    </div>
  );
}
