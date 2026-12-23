"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { apiRequest } from "@/lib/api";
import {
  clearStoredAuth,
  getRoleHome,
  readStoredAuth,
  storeAuth,
} from "@/lib/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const [auth, setAuth] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setAuth(readStoredAuth());
    setIsLoading(false);
  }, []);

  async function login(email, password) {
    const response = await apiRequest("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });

    storeAuth(response);
    setAuth(response);
    router.replace(getRoleHome(response.user.role));
  }

  function logout() {
    clearStoredAuth();
    setAuth(null);
    router.replace("/login");
  }

  const value = useMemo(
    () => ({ auth, isLoading, login, logout }),
    [auth, isLoading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}

export function roleLabel(role) {
  return role.charAt(0) + role.slice(1).toLowerCase();
}
