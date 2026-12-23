"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

const EMPTY_FILTERS = {
  status: "",
  driverId: "",
  customerId: "",
  date: "",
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

export function AdminDashboard() {
  const { auth } = useAuth();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);
  const [metrics, setMetrics] = useState(null);
  const [rides, setRides] = useState([]);
  const [filterOptions, setFilterOptions] = useState({
    drivers: [],
    customers: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedRideId, setExpandedRideId] = useState(null);

  const loadDashboard = useCallback(async () => {
    if (!auth?.token) return;

    setIsLoading(true);
    setError("");

    const query = new URLSearchParams();
    Object.entries(appliedFilters).forEach(([key, value]) => {
      if (value) query.set(key, value);
    });

    try {
      const response = await apiRequest(
        `/admin/metrics${query.size ? `?${query}` : ""}`,
        {
          headers: {
            Authorization: `Bearer ${auth.token}`,
          },
        },
      );

      setMetrics(response.metrics);
      setRides(response.rides);
      setFilterOptions(response.filterOptions);
    } catch (caught) {
      setError(getErrorMessage(caught, "Unable to load the admin dashboard."));
    } finally {
      setIsLoading(false);
    }
  }, [auth?.token, appliedFilters]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  function updateFilter(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
  }

  function applyFilters(event) {
    event.preventDefault();
    setAppliedFilters(filters);
  }

  function clearFilters() {
    setFilters(EMPTY_FILTERS);
    setAppliedFilters(EMPTY_FILTERS);
  }

  const summaryCards = metrics
    ? [
        ["Total rides", metrics.totalRides],
        ["Requested", metrics.requestedRides],
        ["Active", metrics.activeRides],
        ["Completed", metrics.completedRides],
        ["Cancelled", metrics.cancelledRides],
        ["Completed revenue", formatFare(metrics.completedRevenue)],
      ]
    : [];

  return (
    <div className="admin-workspace">
      <header className="page-heading">
        <span className="eyebrow">Admin workspace</span>
        <h1>Fleet dashboard</h1>
        <p>Monitor rides, filter operational data, and review booking details.</p>
      </header>

      {error && (
        <div className="form-error" role="alert">
          {error}
          <button type="button" onClick={loadDashboard}>Try again</button>
        </div>
      )}

      <section className="summary-grid">
        {isLoading && !metrics
          ? Array.from({ length: 6 }, (_, index) => (
              <div className="summary-card loading-card" key={index}>
                Loading…
              </div>
            ))
          : summaryCards.map(([label, value]) => (
              <article className="summary-card" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </article>
            ))}
      </section>

      <section className="admin-panel">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Filters</span>
            <h2>Bookings</h2>
          </div>
          <button className="refresh-button" type="button" onClick={loadDashboard}>
            Refresh
          </button>
        </div>

        <form className="filter-controls" onSubmit={applyFilters}>
          <label htmlFor="status">Status</label>
          <select id="status" name="status" value={filters.status} onChange={updateFilter}>
            <option value="">All statuses</option>
            {[
              "REQUESTED",
              "ACCEPTED",
              "DRIVER_ARRIVING",
              "STARTED",
              "COMPLETED",
              "CANCELLED",
            ].map((status) => (
              <option value={status} key={status}>{formatStatus(status)}</option>
            ))}
          </select>

          <label htmlFor="driverId">Driver</label>
          <select
            id="driverId"
            name="driverId"
            value={filters.driverId}
            onChange={updateFilter}
          >
            <option value="">All drivers</option>
            {filterOptions.drivers.map((driver) => (
              <option value={driver.id} key={driver.id}>
                {driver.name} ({driver.email})
              </option>
            ))}
          </select>

          <label htmlFor="customerId">Customer</label>
          <select
            id="customerId"
            name="customerId"
            value={filters.customerId}
            onChange={updateFilter}
          >
            <option value="">All customers</option>
            {filterOptions.customers.map((customer) => (
              <option value={customer.id} key={customer.id}>
                {customer.name} ({customer.email})
              </option>
            ))}
          </select>

          <label htmlFor="date">Date</label>
          <input
            id="date"
            name="date"
            type="date"
            value={filters.date}
            onChange={updateFilter}
          />

          <div className="filter-actions">
            <button type="submit">Apply filters</button>
            <button className="secondary-button" type="button" onClick={clearFilters}>
              Clear
            </button>
          </div>
        </form>

        {isLoading ? (
          <div className="content-state">Loading bookings…</div>
        ) : rides.length === 0 ? (
          <div className="content-state">
            <strong>No bookings found</strong>
            <p>Try changing or clearing the filters.</p>
          </div>
        ) : (
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Booking</th>
                  <th>Customer</th>
                  <th>Driver</th>
                  <th>Route</th>
                  <th>Requested</th>
                  <th>Status</th>
                  <th>Fare</th>
                </tr>
              </thead>
              <tbody>
                {rides.map((ride) => (
                  <RideRow
                    ride={ride}
                    isExpanded={expandedRideId === ride.id}
                    onToggle={() =>
                      setExpandedRideId((current) =>
                        current === ride.id ? null : ride.id,
                      )
                    }
                    key={ride.id}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function RideRow({ ride, isExpanded, onToggle }) {
  return (
    <>
      <tr
        className="table-row"
        onClick={onToggle}
        aria-expanded={isExpanded}
      >
        <td>
          <strong>#{ride.id.slice(0, 8)}</strong>
          <span className="table-secondary">Created {formatDate(ride.createdAt)}</span>
        </td>
        <td>
          <strong>{ride.customer.name}</strong>
          <span className="table-secondary">{ride.customer.email}</span>
        </td>
        <td>
          <strong>{ride.driver?.name ?? "Not assigned"}</strong>
          <span className="table-secondary">{ride.driver?.email ?? "—"}</span>
        </td>
        <td>
          <strong>{ride.pickup}</strong>
          <span className="table-secondary">to {ride.destination}</span>
        </td>
        <td>{formatDate(ride.requestedAt)}</td>
        <td>
          <span className={`status-badge status-${ride.status.toLowerCase()}`}>
            {formatStatus(ride.status)}
          </span>
        </td>
        <td>{formatFare(ride.estimatedFare)}</td>
      </tr>
      {isExpanded && (
        <tr className="detail-row">
          <td colSpan={7}>
            <div className="ride-detail-summary">
              <div>
                <span>Booking ID</span>
                <strong>{ride.id}</strong>
              </div>
              <div>
                <span>Customer</span>
                <strong>{ride.customer.name} · {ride.customer.email}</strong>
              </div>
              <div>
                <span>Driver</span>
                <strong>
                  {ride.driver
                    ? `${ride.driver.name} · ${ride.driver.email}`
                    : "Not assigned"}
                </strong>
              </div>
              <div>
                <span>Distance</span>
                <strong>{ride.estimatedDistance} km</strong>
              </div>
              <div>
                <span>Notes</span>
                <strong>{ride.notes || "No notes"}</strong>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
