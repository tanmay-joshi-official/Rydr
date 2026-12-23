"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { BookingForm } from "./BookingForm";
import { BookingsList } from "./BookingsList";
import { PageHeader, Icon } from "@/components/ui";

export function CustomerWorkspace() {
  const { auth } = useAuth();
  const [rides, setRides] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadBookings = useCallback(async () => {
    if (!auth?.token) return;

    setIsLoading(true);
    setError("");

    try {
      const response = await apiRequest("/rides", {
        headers: {
          Authorization: `Bearer ${auth.token}`,
        },
      });
      setRides(response.rides);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Unable to load your bookings.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [auth?.token]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  function handleCreated(ride) {
    setRides((current) => [ride, ...current.filter((item) => item.id !== ride.id)]);
  }

  return (
    <div className="customer-workspace">
      <PageHeader
        eyebrow="Customer workspace"
        title="Plan your next ride"
        description="Request a ride, follow every status change, and keep your trip details in one place."
        action={<div className="header-chip"><i /> Live trip updates</div>}
      />
      <div className="customer-grid">
        <BookingForm token={auth?.token} onCreated={handleCreated} />
        <aside className="trip-aside">
          <span className="eyebrow">How it works</span>
          <h3>From request to arrival</h3>
          <div className="flow-step"><span>01</span><div><strong>Request</strong><p>Share pickup, destination, and time.</p></div></div>
          <div className="flow-step"><span>02</span><div><strong>Match</strong><p>A nearby driver accepts your ride.</p></div></div>
          <div className="flow-step"><span>03</span><div><strong>Track</strong><p>Follow status updates in real time.</p></div></div>
          <div className="aside-note"><Icon name="clock" size={18} /><span>Typical matching takes less than 2 minutes.</span></div>
        </aside>
      </div>
      <section className="content-panel">
        <div className="panel-heading">
          <div><span className="eyebrow">Your activity</span><h2>My bookings</h2></div>
          <span className="count-pill">{rides.length} ride{rides.length === 1 ? "" : "s"}</span>
        </div>
        <BookingsList
          rides={rides}
          isLoading={isLoading}
          error={error}
          onRetry={loadBookings}
        />
      </section>
    </div>
  );
}
