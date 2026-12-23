"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { LoadingState } from "@/components/ui";

export function AuthGuard({ allowedRoles, children }) {
  const router = useRouter();
  const { auth, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (!auth) {
      router.replace("/login");
      return;
    }
    if (!allowedRoles.includes(auth.user.role)) {
      router.replace("/dashboard");
    }
  }, [auth, isLoading, allowedRoles, router]);

  if (isLoading) return <div className="page-state"><LoadingState label="Loading your workspace…" /></div>;
  if (!auth || !allowedRoles.includes(auth.user.role)) {
    return <div className="page-state"><LoadingState label="Checking access…" /></div>;
  }

  return children;
}
