"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

function formatStatus(status) {
  return status
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatFare(value) {
  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: "INR",
  }).format(Number(value));
}

export function BookingDetail({ rideId }) {
  const { auth } = useAuth();
  const [ride, setRide] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [error, setError] = useState("");

  const loadRide = useCallback(async (silent = false) => {
    if (!auth?.token) return;

    if (!silent) setIsLoading(true);
    setError("");

    try {
      const response = await apiRequest(`/rides/${rideId}`, {
        headers: {
          Authorization: `Bearer ${auth.token}`,
        },
      });
      setRide(response.ride);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Unable to load this booking.",
      );
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, [auth?.token, rideId]);

  useEffect(() => {
    loadRide();
  }, [loadRide]);

  useEffect(() => {
    if (!ride || ["COMPLETED", "CANCELLED"].includes(ride.status)) return undefined;

    const interval = window.setInterval(() => loadRide(true), 10000);
    return () => window.clearInterval(interval);
  }, [ride?.status, loadRide]);

  async function cancelRide() {
    if (isCancelling) return;

    setIsCancelling(true);
    setError("");

    try {
      const response = await apiRequest(`/rides/${rideId}/cancel`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${auth.token}`,
        },
      });
      setRide(response.ride);
    } catch (caught) {
      setError(
        caught instanceof ApiError
          ? caught.message
          : "Unable to cancel this booking.",
      );
    } finally {
      setIsCancelling(false);
    }
  }

  if (isLoading) {
    return <div className="content-state">Loading booking details…</div>;
  }

  if (!ride) {
    return (
      <div className="content-state error-state" role="alert">
        <p>{error || "This booking could not be found."}</p>
        <button type="button" onClick={() => loadRide()}>Try again</button>
      </div>
    );
  }

  const canCancel = ["REQUESTED", "ACCEPTED", "DRIVER_ARRIVING"].includes(ride.status);

  return (
    <div className="booking-detail">
      <header className="detail-header">
        <div>
          <span className="eyebrow">Booking #{ride.id.slice(0, 8)}</span>
          <h1>{ride.pickup} → {ride.destination}</h1>
        </div>
        <span className={`status-badge status-${ride.status.toLowerCase()}`}>
          {formatStatus(ride.status)}
        </span>
      </header>

      {error && <div className="form-error" role="alert">{error}</div>}

      <section className="detail-grid">
        <div>
          <span>Pickup</span>
          <strong>{ride.pickup}</strong>
        </div>
        <div>
          <span>Destination</span>
          <strong>{ride.destination}</strong>
        </div>
        <div>
          <span>Requested pickup</span>
          <strong>{formatDate(ride.requestedAt)}</strong>
        </div>
        <div>
          <span>Estimated fare</span>
          <strong>{formatFare(ride.estimatedFare)}</strong>
        </div>
        <div>
          <span>Assigned driver</span>
          <strong>{ride.driver?.name ?? "Not assigned yet"}</strong>
        </div>
        <div>
          <span>Notes</span>
          <strong>{ride.notes || "No notes"}</strong>
        </div>
      </section>

      {canCancel && (
        <button
          className="cancel-button"
          type="button"
          onClick={cancelRide}
          disabled={isCancelling}
        >
          {isCancelling ? "Cancelling…" : "Cancel booking"}
        </button>
      )}

      <section className="history-section">
        <h2>Ride status history</h2>
        {ride.statusHistory?.length ? (
          <ol className="history-list">
            {ride.statusHistory.map((entry) => (
              <li key={entry.id}>
                <div>
                  <strong>{formatStatus(entry.newStatus)}</strong>
                  <span>
                    {entry.previousStatus
                      ? `From ${formatStatus(entry.previousStatus)}`
                      : "Booking created"}
                  </span>
                </div>
                <time dateTime={entry.timestamp}>{formatDate(entry.timestamp)}</time>
              </li>
            ))}
          </ol>
        ) : (
          <div className="content-state">No status changes recorded.</div>
        )}
      </section>
    </div>
  );
}
