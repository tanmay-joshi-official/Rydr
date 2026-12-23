"use client";

import { AuthGuard } from "@/components/AuthGuard";
import { DashboardShell } from "@/components/DashboardShell";
import { AdminDashboard } from "@/components/admin/AdminDashboard";

export default function AdminPage() {
  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <DashboardShell>
        <AdminDashboard />
      </DashboardShell>
    </AuthGuard>
  );
}
