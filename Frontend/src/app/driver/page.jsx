"use client";

import { AuthGuard } from "@/components/AuthGuard";
import { DashboardShell } from "@/components/DashboardShell";
import { DriverWorkspace } from "@/components/driver/DriverWorkspace";

export default function DriverPage() {
  return (
    <AuthGuard allowedRoles={["DRIVER"]}>
      <DashboardShell>
        <DriverWorkspace />
      </DashboardShell>
    </AuthGuard>
  );
}
