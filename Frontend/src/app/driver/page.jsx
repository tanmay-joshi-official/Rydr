"use client";

import { AuthGuard } from "@/components/AuthGuard";
import { DashboardShell } from "@/components/DashboardShell";
import { RolePage } from "@/components/RolePage";

export default function DriverPage() {
  return (
    <AuthGuard allowedRoles={["DRIVER"]}>
      <DashboardShell>
        <RolePage role="DRIVER" />
      </DashboardShell>
    </AuthGuard>
  );
}
