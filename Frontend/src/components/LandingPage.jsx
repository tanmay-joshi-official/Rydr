"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/ui";

const values = [
  {
    icon: "clock",
    title: "Book in seconds",
    copy: "Share where you are going and when. Rydr keeps the request simple and clear.",
  },
  {
    icon: "route",
    title: "Know what happens next",
    copy: "Follow every ride status from request to completion without guessing.",
  },
  {
    icon: "driver",
    title: "Trusted driver assignment",
    copy: "Available drivers accept rides in a controlled flow, so every trip has an owner.",
  },
  {
    icon: "chart",
    title: "Built for reliable operations",
    copy: "A calm operational view keeps customers, drivers, and admins aligned.",
  },
];

const features = [
  {
    icon: "calendar",
    title: "Ride request creation",
    copy: "Capture pickup, destination, requested time, and notes in one focused flow.",
  },
  {
    icon: "clock",
    title: "Visible ride status",
    copy: "Customers see the current status and full history as the ride moves forward.",
  },
  {
    icon: "driver",
    title: "Driver assignment",
    copy: "Drivers receive available requests and accept only rides that are still open.",
  },
  {
    icon: "chart",
    title: "Admin monitoring",
    copy: "Operational metrics and filters give teams a clear view of every booking.",
  },
];

export function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pageRef = useRef(null);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return undefined;

    page.classList.add("reveal-ready");

    const targets = page.querySelectorAll("[data-reveal]");
    targets.forEach((target, index) => {
      target.style.setProperty("--reveal-delay", `${(index % 4) * 70}ms`);
    });

    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-revealed");
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12, rootMargin: "0px 0px -60px" },
        )
      : null;

    if (observer) {
      targets.forEach((target) => observer.observe(target));
    } else {
      targets.forEach((target) => target.classList.add("is-revealed"));
    }

    function handleScroll() {
      const scrollY = window.scrollY;
      const scrollRange = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1,
      );

      page.style.setProperty(
        "--hero-parallax",
        `${Math.min(scrollY, 360) * -0.055}px`,
      );
      page.style.setProperty(
        "--scroll-progress",
        `${Math.min(scrollY / scrollRange, 1)}`,
      );
      page.style.setProperty(
        "--nav-shadow",
        scrollY > 24
          ? "0 8px 24px rgba(16, 38, 32, 0.07)"
          : "none",
      );
    }

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", handleScroll);
      page.classList.remove("reveal-ready");
    };
  }, []);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <div className="landing-page" ref={pageRef}>
      <header className="landing-nav">
        <span className="landing-scroll-progress" aria-hidden="true" />
        <Link className="landing-brand" href="/" aria-label="Rydr home">
          <span className="brand-mark"><Icon name="route" size={20} /></span>
          <span>Rydr <small>Fleet OS</small></span>
        </Link>
        <nav className={menuOpen ? "landing-links open" : "landing-links"} aria-label="Primary navigation">
          <a href="#why" onClick={closeMenu}>Why Rydr</a>
          <a href="#how" onClick={closeMenu}>How it works</a>
          <a href="#features" onClick={closeMenu}>Platform</a>
          <a href="#trust" onClick={closeMenu}>Trust</a>
          <Link className="mobile-login" href="/login" onClick={closeMenu}>Sign in</Link>
        </nav>
        <div className="landing-nav-actions">
          <Link className="nav-login" href="/login">Sign in</Link>
          <Link className="landing-primary" href="/login">Book a ride <Icon name="arrow" size={17} /></Link>
        </div>
        <button className="landing-menu" type="button" onClick={() => setMenuOpen((value) => !value)} aria-label="Toggle navigation" aria-expanded={menuOpen}>
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>
      </header>

      <main>
        <section className="landing-hero">
          <div className="hero-copy" data-reveal>
            <div className="hero-kicker"><i /> Fleet booking, thoughtfully built</div>
            <h1>Every ride, clearly <span>under control.</span></h1>
            <p>Rydr brings booking, driver assignment, live status, and fleet oversight into one calm, reliable platform.</p>
            <div className="hero-actions">
              <Link className="landing-primary large" href="/login">Book your first ride <Icon name="arrow" size={18} /></Link>
              <a className="landing-secondary large" href="#product">Explore the platform <Icon name="chevron" size={17} /></a>
            </div>
            <div className="hero-trust">
              <div className="trust-avatars"><span>C</span><span>D</span><span>A</span></div>
              <div><strong>Built for every role</strong><small>Customers, drivers, and operations teams</small></div>
            </div>
          </div>

          <div className="hero-preview" data-reveal aria-label="Rydr booking product preview">
            <div className="preview-toolbar">
              <div className="preview-brand"><span className="brand-mark"><Icon name="route" size={17} /></span><strong>Rydr</strong></div>
              <span className="preview-live"><i /> Live</span>
            </div>
            <div className="preview-layout">
              <aside className="preview-sidebar">
                <span className="active"><Icon name="calendar" size={17} /></span>
                <span><Icon name="ride" size={17} /></span>
                <span><Icon name="chart" size={17} /></span>
              </aside>
              <div className="preview-main">
                <div className="preview-heading"><div><small>Good morning</small><strong>Plan your ride</strong></div><span>Customer</span></div>
                <div className="preview-route-card">
                  <div className="preview-route-title"><span>New ride request</span><b>Estimated ₹ 248</b></div>
                  <div className="preview-route">
                    <div><i /><span>Central Station</span></div>
                    <b />
                    <div><i /><span>Airport Terminal 2</span></div>
                  </div>
                  <div className="preview-fields"><span><Icon name="calendar" size={14} /> Today, 10:30 AM</span><span>2 passengers</span></div>
                  <button type="button">Request ride <Icon name="arrow" size={15} /></button>
                </div>
                <div className="preview-status">
                  <div><span className="preview-status-icon"><Icon name="check" size={15} /></span><div><strong>Ride requested</strong><small>Waiting for a driver</small></div></div>
                  <span>Just now</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="trust-strip" data-reveal aria-label="Platform trust points">
          <span>Designed for clarity</span>
          <span><i /> Transparent status</span>
          <span><i /> Controlled assignment</span>
          <span><i /> Operational visibility</span>
        </section>

        <section className="landing-section" id="why">
          <div className="section-heading" data-reveal>
            <span className="eyebrow">Why Rydr</span>
            <h2>A better way to move from request to arrival.</h2>
            <p>Simple for customers. Fast for drivers. Clear for operations.</p>
          </div>
          <div className="value-grid">
            {values.map((value, index) => (
              <article className="value-card" data-reveal key={value.title}>
                <span className="value-number">0{index + 1}</span>
                <div className="value-icon"><Icon name={value.icon} size={22} /></div>
                <h3>{value.title}</h3>
                <p>{value.copy}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-section journey-section" id="how">
          <div className="section-heading centered" data-reveal>
            <span className="eyebrow">How it works</span>
            <h2>Three steps. One clear journey.</h2>
            <p>Rydr removes uncertainty from the moments that matter.</p>
          </div>
          <div className="journey">
            <article data-reveal>
              <span>01</span>
              <div className="journey-icon"><Icon name="calendar" size={24} /></div>
              <h3>Request your ride</h3>
              <p>Enter pickup, destination, requested time, and any useful notes.</p>
            </article>
            <div className="journey-line"><i /></div>
            <article data-reveal>
              <span>02</span>
              <div className="journey-icon"><Icon name="driver" size={24} /></div>
              <h3>Get matched</h3>
              <p>An available driver accepts the request and becomes the assigned owner.</p>
            </article>
            <div className="journey-line"><i /></div>
            <article data-reveal>
              <span>03</span>
              <div className="journey-icon"><Icon name="route" size={24} /></div>
              <h3>Follow every update</h3>
              <p>Track the ride through arrival, start, completion, or cancellation.</p>
            </article>
          </div>
        </section>

        <section className="landing-section feature-section" id="features">
          <div className="section-heading" data-reveal>
            <span className="eyebrow">Platform</span>
            <h2>Everything a ride needs. Nothing it doesn’t.</h2>
            <p>A focused product for the exact moments customers, drivers, and operators care about.</p>
          </div>
          <div className="feature-grid">
            {features.map((feature) => (
              <article className="feature-card" data-reveal key={feature.title}>
                <div className="feature-icon"><Icon name={feature.icon} size={21} /></div>
                <h3>{feature.title}</h3>
                <p>{feature.copy}</p>
                <span>Designed for clarity <Icon name="arrow" size={14} /></span>
              </article>
            ))}
          </div>
        </section>

        <section className="landing-section trust-section" id="trust">
          <div className="trust-panel">
            <div className="trust-copy" data-reveal>
              <span className="eyebrow">Confidence by design</span>
              <h2>Trust is built into every step.</h2>
              <p>Rydr gives everyone the information they need, when they need it—without hiding the important details.</p>
              <ul>
                <li><span><Icon name="check" size={16} /></span><div><strong>Clear booking visibility</strong><small>Pickup, destination, fare, and requested time stay easy to find.</small></div></li>
                <li><span><Icon name="check" size={16} /></span><div><strong>Controlled ride lifecycle</strong><small>Every status change follows a valid operational sequence.</small></div></li>
                <li><span><Icon name="check" size={16} /></span><div><strong>One source of truth</strong><small>Customers, drivers, and admins work from the same ride record.</small></div></li>
              </ul>
            </div>
            <div className="trust-visual" data-reveal>
              <div className="trust-card primary">
                <div><span>Ride status</span><strong>Driver arriving</strong></div>
                <div className="status-progress"><i className="done" /><i className="done" /><i className="active" /><i /></div>
                <div className="driver-row"><span className="driver-avatar">D</span><div><strong>Assigned driver</strong><small>Driver is on the way</small></div><span className="live-pill"><i /> Live</span></div>
              </div>
              <div className="trust-card float">
                <span><Icon name="check" size={15} /></span>
                <div><strong>Status update recorded</strong><small>Timestamped and visible to the customer</small></div>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-section product-section" id="product">
          <div className="section-heading centered" data-reveal>
            <span className="eyebrow">The product</span>
            <h2>Calm interfaces for fast-moving operations.</h2>
            <p>A focused workspace that feels clear from the first screen.</p>
          </div>
          <div className="product-preview" data-reveal>
            <div className="product-topbar">
              <div><span className="brand-mark"><Icon name="route" size={17} /></span><strong>Rydr Operations</strong></div>
              <span><i /> Live workspace</span>
            </div>
            <div className="product-body">
              <aside><span className="active"><Icon name="chart" size={18} /></span><span><Icon name="ride" size={18} /></span><span><Icon name="users" size={18} /></span></aside>
              <div className="product-content">
                <div className="product-title"><div><small>Operations overview</small><strong>Fleet dashboard</strong></div><button type="button">Refresh data</button></div>
                <div className="product-kpis">
                  <div><span>Total rides</span><strong>128</strong><small>All requests</small></div>
                  <div><span>Active</span><strong>24</strong><small>In operation</small></div>
                  <div><span>Completed</span><strong>96</strong><small>Delivered</small></div>
                  <div><span>Revenue</span><strong>₹42k</strong><small>Completed fares</small></div>
                </div>
                <div className="product-table">
                  <div className="table-toolbar"><strong>Bookings</strong><span>Search or filter</span></div>
                  <div className="table-head"><span>Booking</span><span>Customer</span><span>Driver</span><span>Status</span></div>
                  {[
                    ["#8F2A1C", "Aarav Shah", "Neha Singh", "In progress"],
                    ["#41C9D2", "Mira Patel", "Unassigned", "Requested"],
                    ["#72D10A", "Dev Mehta", "Rohan Das", "Completed"],
                  ].map((row) => (
                    <div className="table-row" key={row[0]}><span>{row[0]}</span><span>{row[1]}</span><span>{row[2]}</span><span className={`mini-status ${row[3].toLowerCase().replace(" ","-")}`}>{row[3]}</span></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-section final-cta" data-reveal>
          <div>
            <span className="eyebrow">Start with Rydr</span>
            <h2>Ready for a clearer ride experience?</h2>
            <p>Book a ride, manage a queue, or explore the operational dashboard—one simple workspace gets you there.</p>
          </div>
          <div className="final-actions">
            <Link className="landing-primary large" href="/login">Explore the platform <Icon name="arrow" size={18} /></Link>
            <Link className="landing-secondary large" href="/login">Join as a driver</Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer">
        <Link className="landing-brand" href="/">
          <span className="brand-mark"><Icon name="route" size={20} /></span>
          <span>Rydr <small>Fleet OS</small></span>
        </Link>
        <p>Clear rides. Confident operations.</p>
        <nav aria-label="Footer navigation">
          <a href="#why">Why Rydr</a>
          <a href="#how">How it works</a>
          <a href="#features">Platform</a>
          <Link href="/login">Sign in</Link>
        </nav>
        <span className="footer-copy">© 2026 Rydr. Built for reliable movement.</span>
      </footer>
    </div>
  );
}
