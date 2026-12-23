"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { Icon, StatusBadge, LoadingState, EmptyState, Alert } from "@/components/ui";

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
    return <LoadingState label="Loading booking details…" />;
  }

  if (!ride) {
    return (
      <Alert type="error">{error || "This booking could not be found."}<button type="button" onClick={() => loadRide()}>Try again</button></Alert>
    );
  }

  const canCancel = ["REQUESTED", "ACCEPTED", "DRIVER_ARRIVING"].includes(ride.status);

  return (
    <div className="booking-detail">
      <Link className="back-link" href="/customer"><Icon name="arrow" size={16} /> Back to my rides</Link>
      <header className="detail-hero">
        <div className="detail-title">
          <span className="eyebrow">Booking #{ride.id.slice(0, 8)}</span>
          <h1>{ride.pickup} <span>to</span> {ride.destination}</h1>
          <p>Requested for {formatDate(ride.requestedAt)}</p>
        </div>
        <StatusBadge status={ride.status} />
      </header>

      {error && <Alert type="error">{error}</Alert>}

      <div className="detail-layout">
        <section className="detail-main">
          <div className="route-preview">
            <div className="route-preview-line"><i /><b /><i /></div>
            <div><span>Pickup</span><strong>{ride.pickup}</strong><span>Destination</span><strong>{ride.destination}</strong></div>
          </div>
          <div className="detail-facts">
            <div><Icon name="clock" /><span>Pickup time</span><strong>{formatDate(ride.requestedAt)}</strong></div>
            <div><Icon name="ride" /><span>Estimated fare</span><strong>{formatFare(ride.estimatedFare)}</strong></div>
            <div><Icon name="driver" /><span>Assigned driver</span><strong>{ride.driver?.name ?? "Matching in progress"}</strong></div>
          </div>
          {ride.notes && <div className="detail-note"><span>Ride notes</span><p>{ride.notes}</p></div>}
          {canCancel && <button className="danger-button" type="button" onClick={cancelRide} disabled={isCancelling}>{isCancelling ? "Cancelling…" : "Cancel this booking"}</button>}
        </section>
        <aside className="history-panel">
          <div className="panel-heading"><div><span className="eyebrow">Live timeline</span><h2>Ride status history</h2></div><span className="live-dot"><i /> Live</span></div>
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
          <EmptyState icon="clock" title="No status changes" description="Status updates will appear here." />
        )}
        </aside>
      </div>
    </div>
  );
}
