"use client";

import { useRef, useState } from "react";
import { ApiError, apiRequest } from "@/lib/api";

function createIdempotencyKey() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function BookingForm({ token, onCreated }) {
  const [pickup, setPickup] = useState("");
  const [destination, setDestination] = useState("");
  const [requestedAt, setRequestedAt] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);
  const idempotencyKeyRef = useRef(null);

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSubmittingRef.current) return;

    setError("");

    if (pickup.trim().length < 2 || destination.trim().length < 2) {
      setError("Enter both a pickup and destination.");
      return;
    }

    if (!requestedAt || Number.isNaN(Date.parse(requestedAt))) {
      setError("Choose a valid pickup date and time.");
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = createIdempotencyKey();
    }

    try {
      const response = await apiRequest("/rides", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Idempotency-Key": idempotencyKeyRef.current,
        },
        body: JSON.stringify({
          pickup: pickup.trim(),
          destination: destination.trim(),
          requestedAt: new Date(requestedAt).toISOString(),
          notes: notes.trim() || undefined,
        }),
      });

      onCreated(response.ride);
      setPickup("");
      setDestination("");
      setRequestedAt("");
      setNotes("");
      idempotencyKeyRef.current = null;
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Unable to create the booking. Please try again.",
      );
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <section className="booking-form-card">
      <div>
        <span className="eyebrow">New booking</span>
        <h2>Request a ride</h2>
      </div>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="pickup">Pickup location</label>
        <input
          id="pickup"
          value={pickup}
          onChange={(event) => setPickup(event.target.value)}
          placeholder="Enter pickup address"
          required
        />

        <label htmlFor="destination">Destination</label>
        <input
          id="destination"
          value={destination}
          onChange={(event) => setDestination(event.target.value)}
          placeholder="Enter destination"
          required
        />

        <label htmlFor="requestedAt">Requested pickup date and time</label>
        <input
          id="requestedAt"
          type="datetime-local"
          value={requestedAt}
          onChange={(event) => setRequestedAt(event.target.value)}
          required
        />

        <label htmlFor="notes">Notes (optional)</label>
        <textarea
          id="notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          rows={3}
          maxLength={500}
          placeholder="Add pickup instructions"
        />

        {error && <div className="form-error" role="alert">{error}</div>}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating booking…" : "Create booking"}
        </button>
      </form>
    </section>
  );
}
