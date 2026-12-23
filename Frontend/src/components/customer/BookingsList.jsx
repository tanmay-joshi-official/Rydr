import Link from "next/link";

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

export function BookingsList({ rides, isLoading, error, onRetry }) {
  if (isLoading) {
    return <div className="content-state">Loading your bookings…</div>;
  }

  if (error) {
    return (
      <div className="content-state error-state" role="alert">
        <p>{error}</p>
        <button type="button" onClick={onRetry}>Try again</button>
      </div>
    );
  }

  if (rides.length === 0) {
    return (
      <div className="content-state">
        <strong>No bookings yet</strong>
        <p>Create your first ride request using the form.</p>
      </div>
    );
  }

  return (
    <div className="booking-list">
      {rides.map((ride) => (
        <Link className="booking-card" href={`/customer/rides/${ride.id}`} key={ride.id}>
          <div className="booking-card-header">
            <span className={`status-badge status-${ride.status.toLowerCase()}`}>
              {formatStatus(ride.status)}
            </span>
            <span className="booking-id">#{ride.id.slice(0, 8)}</span>
          </div>
          <strong>{ride.pickup} → {ride.destination}</strong>
          <dl>
            <div>
              <dt>Requested</dt>
              <dd>{formatDate(ride.requestedAt)}</dd>
            </div>
            <div>
              <dt>Estimated fare</dt>
              <dd>{formatFare(ride.estimatedFare)}</dd>
            </div>
          </dl>
          <span className="card-link">View booking details →</span>
        </Link>
      ))}
    </div>
  );
}
