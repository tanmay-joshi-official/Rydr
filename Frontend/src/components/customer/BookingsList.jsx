import Link from "next/link";
import { Icon, StatusBadge, LoadingState, EmptyState, Alert } from "@/components/ui";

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
    return <LoadingState label="Loading your bookings…" />;
  }

  if (error) {
    return (
      <Alert type="error">{error}<button type="button" onClick={onRetry}>Try again</button></Alert>
    );
  }

  if (rides.length === 0) {
    return (
      <EmptyState icon="calendar" title="No bookings yet" description="Create your first ride request using the form." />
    );
  }

  return (
    <div className="booking-list">
      {rides.map((ride) => (
        <Link className="booking-card" href={`/customer/rides/${ride.id}`} key={ride.id}>
          <div className="booking-card-header">
            <StatusBadge status={ride.status} />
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
          <span className="card-link">View booking <Icon name="arrow" size={15} /></span>
        </Link>
      ))}
    </div>
  );
}
