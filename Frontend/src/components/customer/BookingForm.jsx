"use client";

import { useRef, useState } from "react";
import { ApiError, apiRequest } from "@/lib/api";
import { Icon } from "@/components/ui";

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
    <section className="booking-form-card premium-panel">
      <div className="panel-heading">
        <div><span className="eyebrow">New booking</span><h2>Request a ride</h2></div>
        <span className="form-icon"><Icon name="ride" /></span>
      </div>
      <form onSubmit={handleSubmit} noValidate>
        <div className="route-fields">
          <div className="route-marker pickup"><i /></div>
          <div className="field">
            <label htmlFor="pickup">Pickup location</label>
            <div className="input-wrap"><Icon name="pin" size={18} /><input id="pickup" value={pickup} onChange={(event) => setPickup(event.target.value)} placeholder="Enter pickup address" required /></div>
          </div>
          <div className="route-connector" />
          <div className="route-marker destination"><i /></div>
          <div className="field">
            <label htmlFor="destination">Destination</label>
            <div className="input-wrap"><Icon name="route" size={18} /><input id="destination" value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="Where are you going?" required /></div>
          </div>
        </div>
        <div className="form-row">
          <div className="field"><label htmlFor="requestedAt">Pickup date & time</label><div className="input-wrap"><Icon name="calendar" size={18} /><input id="requestedAt" type="datetime-local" value={requestedAt} onChange={(event) => setRequestedAt(event.target.value)} required /></div></div>
          <div className="field"><label htmlFor="notes">Notes <span>Optional</span></label><textarea id="notes" value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} maxLength={500} placeholder="Pickup instructions or details" /></div>
        </div>

        {error && <div className="form-error" role="alert">{error}</div>}

        <button className="primary-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating booking…" : "Request ride"} <Icon name="arrow" size={18} />
        </button>
      </form>
    </section>
  );
}
