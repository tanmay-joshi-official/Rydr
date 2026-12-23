"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getRoleHome } from "@/lib/auth";
import { LoadingState } from "@/components/ui";

export default function DashboardRedirect() {
  const router = useRouter();
  const { auth, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    router.replace(auth ? getRoleHome(auth.user.role) : "/login");
  }, [auth, isLoading, router]);

  return <div className="page-state"><LoadingState label="Opening your workspace…" /></div>;
}
