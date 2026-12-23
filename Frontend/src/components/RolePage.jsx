const copy = {
  CUSTOMER: {
    title: "Customer workspace",
    description: "Ride booking and tracking will be added in the next project phase.",
  },
  DRIVER: {
    title: "Driver workspace",
    description: "Available and assigned rides will be added in the next project phase.",
  },
  ADMIN: {
    title: "Admin workspace",
    description: "Fleet monitoring and operational metrics will be added in the next project phase.",
  },
};

export function RolePage({ role }) {
  return (
    <section className="page-card">
      <span className="eyebrow">Foundation ready</span>
      <h1>{copy[role].title}</h1>
      <p>{copy[role].description}</p>
    </section>
  );
}
