"use client";

import { useParams } from "next/navigation";
import { AuthGuard } from "@/components/AuthGuard";
import { DashboardShell } from "@/components/DashboardShell";
import { BookingDetail } from "@/components/customer/BookingDetail";

export default function CustomerRideDetailPage() {
  const { id } = useParams();

  return (
    <AuthGuard allowedRoles={["CUSTOMER"]}>
      <DashboardShell>
        <BookingDetail rideId={id} />
      </DashboardShell>
    </AuthGuard>
  );
}
