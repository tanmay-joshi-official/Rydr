"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Alert, EmptyState, Icon, LoadingState, PageHeader, StatusBadge } from "@/components/ui";

const NEXT_STATUS = { ACCEPTED: "DRIVER_ARRIVING", DRIVER_ARRIVING: "STARTED", STARTED: "COMPLETED" };
const NEXT_LABEL = { DRIVER_ARRIVING: "On my way", STARTED: "Start ride", COMPLETED: "Complete ride" };

function formatDate(value) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(value));
}

function formatFare(value) {
  return new Intl.NumberFormat("en", { style: "currency", currency: "INR" }).format(Number(value));
}

function errorMessage(caught, fallback) {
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
    setIsLoading(true); setError("");
    try {
      const headers = { Authorization: `Bearer ${auth.token}` };
      const [a, b] = await Promise.all([apiRequest("/rides/available", { headers }), apiRequest("/rides/assigned", { headers })]);
      setAvailable(a.rides); setAssigned(b.rides);
    } catch (caught) { setError(errorMessage(caught, "Unable to load rides.")); }
    finally { setIsLoading(false); }
  }, [auth?.token]);

  useEffect(() => { loadRides(); }, [loadRides]);

  async function acceptRide(id) {
    if (processingId) return;
    setProcessingId(id); setError(""); setSuccess("");
    try {
      const response = await apiRequest(`/rides/${id}/accept`, { method: "POST", headers: { Authorization: `Bearer ${auth.token}` } });
      setAvailable((current) => current.filter((ride) => ride.id !== id));
      setAssigned((current) => [response.ride, ...current.filter((ride) => ride.id !== id)]);
      setSuccess("Ride accepted. You can now manage it from My rides.");
    } catch (caught) { setError(errorMessage(caught, "Unable to accept this ride.")); await loadRides(); }
    finally { setProcessingId(null); }
  }

  async function updateStatus(id, status) {
    if (processingId) return;
    setProcessingId(id); setError(""); setSuccess("");
    try {
      const response = await apiRequest(`/rides/${id}/status`, { method: "PATCH", headers: { Authorization: `Bearer ${auth.token}` }, body: JSON.stringify({ status }) });
      setAssigned((current) => current.map((ride) => ride.id === id ? response.ride : ride));
      setSuccess(`Ride updated to ${NEXT_LABEL[status] || status}.`);
    } catch (caught) { setError(errorMessage(caught, "Unable to update this ride.")); await loadRides(); }
    finally { setProcessingId(null); }
  }

  const activeRide = assigned.find((ride) => ride.status !== "COMPLETED");

  return (
    <div className="driver-workspace">
      <PageHeader eyebrow="Driver workspace" title="Dispatch queue" description="Accept incoming requests and move your assigned rides through the operational lifecycle." action={<button className="secondary-button" type="button" onClick={loadRides}><Icon name="refresh" size={17} /> Refresh queue</button>} />
      {error && <Alert type="error">{error}</Alert>}
      {success && <Alert type="success">{success}</Alert>}
      <div className="driver-metrics">
        <div><span>Available requests</span><strong>{available.length}</strong><small>Waiting for a driver</small></div>
        <div><span>Assigned rides</span><strong>{assigned.length}</strong><small>In your queue</small></div>
        <div><span>Active ride</span><strong>{activeRide ? "1" : "0"}</strong><small>{activeRide ? "Currently in progress" : "No active trip"}</small></div>
      </div>
      <section className="dispatch-map">
        <div className="map-canvas">
          <span className="map-grid-line one" /><span className="map-grid-line two" /><span className="map-grid-line three" />
          <div className="map-route"><i /><b /><i /></div>
          <div className="map-pin pin-a"><Icon name="pin" size={16} /><span>Pickup zone</span></div>
          <div className="map-pin pin-b"><Icon name="ride" size={16} /><span>Active route</span></div>
        </div>
        <div className="map-summary">
          <span className="eyebrow">Dispatch overview</span>
          <h2>{available.length ? "New requests are ready" : "The queue is clear"}</h2>
          <p>{available.length ? `${available.length} request${available.length === 1 ? "" : "s"} waiting for assignment.` : "New incoming rides will appear in the queue."}</p>
          <div><span>Available</span><strong>{available.length}</strong></div>
          <div><span>Assigned</span><strong>{assigned.length}</strong></div>
        </div>
      </section>
      <div className="driver-layout">
        <section className="queue-panel">
          <div className="panel-heading"><div><span className="eyebrow">Incoming</span><h2>Available rides</h2></div><span className="count-pill">{available.length}</span></div>
          {isLoading ? <LoadingState label="Loading ride queue…" /> : available.length === 0 ? <EmptyState icon="ride" title="Queue is clear" description="New requested rides will appear here." /> : (
            <div className="queue-list">{available.map((ride) => (
              <article className="queue-card" key={ride.id}>
                <div className="queue-card-top"><StatusBadge status="REQUESTED" /><span>#{ride.id.slice(0, 8)}</span></div>
                <div className="queue-route"><div><i /><span>{ride.pickup}</span></div><b /><div><i /><span>{ride.destination}</span></div></div>
                <div className="queue-meta"><span><Icon name="users" size={16} />{ride.customer.name}</span><span><Icon name="clock" size={16} />{formatDate(ride.requestedAt)}</span><strong>{formatFare(ride.estimatedFare)}</strong></div>
                <button className="primary-button" type="button" onClick={() => acceptRide(ride.id)} disabled={processingId !== null}>{processingId === ride.id ? "Accepting…" : "Accept ride"}<Icon name="arrow" size={18} /></button>
              </article>
            ))}</div>
          )}
        </section>
        <section className="assigned-panel">
          <div className="panel-heading"><div><span className="eyebrow">My work</span><h2>Assigned rides</h2></div><span className="count-pill">{assigned.length}</span></div>
          {isLoading ? <LoadingState label="Loading assigned rides…" /> : assigned.length === 0 ? <EmptyState icon="driver" title="No assigned rides" description="Accept a request to begin managing a trip." /> : (
            <div className="assigned-list">{assigned.map((ride) => {
              const next = NEXT_STATUS[ride.status];
              return (
                <article className={`assigned-card ${ride.status === "COMPLETED" ? "complete" : ""}`} key={ride.id}>
                  <div className="assigned-top"><StatusBadge status={ride.status} /><span>#{ride.id.slice(0, 8)}</span></div>
                  <h3>{ride.pickup} <span>→</span> {ride.destination}</h3>
                  <div className="assigned-facts"><span><Icon name="users" size={15} />{ride.customer.name}</span><span><Icon name="clock" size={15} />{formatDate(ride.requestedAt)}</span><strong>{formatFare(ride.estimatedFare)}</strong></div>
                  {next ? <button className="status-button" type="button" onClick={() => updateStatus(ride.id, next)} disabled={processingId !== null}>{processingId === ride.id ? "Updating…" : NEXT_LABEL[next]}<Icon name="arrow" size={17} /></button> : <div className="complete-label"><Icon name="check" size={17} /> Lifecycle complete</div>}
                </article>
              );
            })}</div>
          )}
        </section>
      </div>
    </div>
  );
}
