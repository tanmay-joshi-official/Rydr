"use client";

import { AuthGuard } from "@/components/AuthGuard";
import { DashboardShell } from "@/components/DashboardShell";
import { CustomerWorkspace } from "@/components/customer/CustomerWorkspace";

export default function CustomerPage() {
  return (
    <AuthGuard allowedRoles={["CUSTOMER"]}>
      <DashboardShell>
        <CustomerWorkspace />
      </DashboardShell>
    </AuthGuard>
  );
}
