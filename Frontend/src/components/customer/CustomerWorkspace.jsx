"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { BookingForm } from "./BookingForm";
import { BookingsList } from "./BookingsList";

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
      <header className="page-heading">
        <span className="eyebrow">Customer workspace</span>
        <h1>Your rides</h1>
        <p>Request a ride and keep track of its current status.</p>
      </header>

      <BookingForm token={auth?.token} onCreated={handleCreated} />

      <section className="bookings-section">
        <h2>My bookings</h2>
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
