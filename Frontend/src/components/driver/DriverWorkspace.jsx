"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const NEXT_STATUS = {
  ACCEPTED: "DRIVER_ARRIVING",
  DRIVER_ARRIVING: "STARTED",
  STARTED: "COMPLETED",
};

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

function getErrorMessage(caught, fallback) {
  return caught instanceof ApiError ? caught.message : fallback;
}

export function DriverWorkspace() {
  const { auth } = useAuth();
  const [available, setAvailable] = useState([]);
  const [assigned, setAssigned] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [processingId, setProcessingId] = useState(null);

  const loadRides = useCallback(async () => {
    if (!auth?.token) return;

    setIsLoading(true);
    setError("");

    try {
      const headers = { Authorization: `Bearer ${auth.token}` };
      const [availableResponse, assignedResponse] = await Promise.all([
        apiRequest("/rides/available", { headers }),
        apiRequest("/rides/assigned", { headers }),
      ]);

      setAvailable(availableResponse.rides);
      setAssigned(assignedResponse.rides);
    } catch (caught) {
      setError(getErrorMessage(caught, "Unable to load rides."));
    } finally {
      setIsLoading(false);
    }
  }, [auth?.token]);

  useEffect(() => {
    loadRides();
  }, [loadRides]);

  async function acceptRide(rideId) {
    if (processingId) return;

    setProcessingId(rideId);
    setError("");
    setSuccess("");

    try {
      const response = await apiRequest(`/rides/${rideId}/accept`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${auth.token}`,
        },
      });

      setAvailable((current) => current.filter((ride) => ride.id !== rideId));
      setAssigned((current) => [
        response.ride,
        ...current.filter((ride) => ride.id !== rideId),
      ]);
      setSuccess("Ride accepted successfully.");
    } catch (caught) {
      setError(getErrorMessage(caught, "Unable to accept this ride."));
      await loadRides();
    } finally {
      setProcessingId(null);
    }
  }

  async function updateStatus(rideId, status) {
    if (processingId) return;

    setProcessingId(rideId);
    setError("");
    setSuccess("");

    try {
      const response = await apiRequest(`/rides/${rideId}/status`, {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${auth.token}`,
        },
        body: JSON.stringify({ status }),
      });

      setAssigned((current) =>
        current.map((ride) => (ride.id === rideId ? response.ride : ride)),
      );
      setSuccess(`Ride status updated to ${formatStatus(status)}.`);
    } catch (caught) {
      setError(getErrorMessage(caught, "Unable to update this ride."));
      await loadRides();
    } finally {
      setProcessingId(null);
    }
  }

  return (
    <div className="driver-workspace">
      <header className="page-heading">
        <span className="eyebrow">Driver workspace</span>
        <h1>Ride operations</h1>
        <p>Accept requested rides and update your assigned ride lifecycle.</p>
      </header>

      {error && <div className="form-error" role="alert">{error}</div>}
      {success && <div className="success-message" role="status">{success}</div>}

      <section className="driver-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Available</span>
            <h2>Requested rides</h2>
          </div>
          <button className="refresh-button" type="button" onClick={loadRides}>
            Refresh
          </button>
        </div>

        {isLoading ? (
          <div className="content-state">Loading available rides…</div>
        ) : available.length === 0 ? (
          <div className="content-state">
            <strong>No available rides</strong>
            <p>New requested rides will appear here.</p>
          </div>
        ) : (
          <div className="driver-ride-list">
            {available.map((ride) => (
              <article className="driver-ride-card" key={ride.id}>
                <div className="ride-card-top">
                  <span className="status-badge status-requested">Requested</span>
                  <span className="booking-id">#{ride.id.slice(0, 8)}</span>
                </div>
                <h3>{ride.pickup} → {ride.destination}</h3>
                <dl>
                  <div>
                    <dt>Customer</dt>
                    <dd>{ride.customer.name}</dd>
                  </div>
                  <div>
                    <dt>Requested</dt>
                    <dd>{formatDate(ride.requestedAt)}</dd>
                  </div>
                  <div>
                    <dt>Estimated fare</dt>
                    <dd>{formatFare(ride.estimatedFare)}</dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={() => acceptRide(ride.id)}
                  disabled={processingId !== null}
                >
                  {processingId === ride.id ? "Accepting…" : "Accept ride"}
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="driver-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Assigned</span>
            <h2>My rides</h2>
          </div>
        </div>

        {isLoading ? (
          <div className="content-state">Loading assigned rides…</div>
        ) : assigned.length === 0 ? (
          <div className="content-state">
            <strong>No assigned rides</strong>
            <p>Accepted rides will appear here.</p>
          </div>
        ) : (
          <div className="driver-ride-list">
            {assigned.map((ride) => {
              const nextStatus = NEXT_STATUS[ride.status];

              return (
                <article className="driver-ride-card" key={ride.id}>
                  <div className="ride-card-top">
                    <span className={`status-badge status-${ride.status.toLowerCase()}`}>
                      {formatStatus(ride.status)}
                    </span>
                    <span className="booking-id">#{ride.id.slice(0, 8)}</span>
                  </div>
                  <h3>{ride.pickup} → {ride.destination}</h3>
                  <dl>
                    <div>
                      <dt>Customer</dt>
                      <dd>{ride.customer.name}</dd>
                    </div>
                    <div>
                      <dt>Requested</dt>
                      <dd>{formatDate(ride.requestedAt)}</dd>
                    </div>
                    <div>
                      <dt>Estimated fare</dt>
                      <dd>{formatFare(ride.estimatedFare)}</dd>
                    </div>
                  </dl>
                  {nextStatus ? (
                    <button
                      type="button"
                      onClick={() => updateStatus(ride.id, nextStatus)}
                      disabled={processingId !== null}
                    >
                      {processingId === ride.id
                        ? "Updating…"
                        : `Mark ${formatStatus(nextStatus)}`}
                    </button>
                  ) : (
                    <span className="completed-label">Ride lifecycle complete</span>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
