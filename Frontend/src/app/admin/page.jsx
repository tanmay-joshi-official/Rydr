"use client";

import { AuthGuard } from "@/components/AuthGuard";
import { DashboardShell } from "@/components/DashboardShell";
import { RolePage } from "@/components/RolePage";

export default function AdminPage() {
  return (
    <AuthGuard allowedRoles={["ADMIN"]}>
      <DashboardShell>
        <RolePage role="ADMIN" />
      </DashboardShell>
    </AuthGuard>
  );
}
