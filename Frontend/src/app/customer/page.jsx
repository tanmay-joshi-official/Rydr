"use client";

import { AuthGuard } from "@/components/AuthGuard";
import { DashboardShell } from "@/components/DashboardShell";
import { RolePage } from "@/components/RolePage";

export default function CustomerPage() {
  return (
    <AuthGuard allowedRoles={["CUSTOMER"]}>
      <DashboardShell>
        <RolePage role="CUSTOMER" />
      </DashboardShell>
    </AuthGuard>
  );
}
