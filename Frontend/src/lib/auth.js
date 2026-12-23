const STORAGE_KEY = "rydr-auth";

export function readStoredAuth() {
  if (typeof window === "undefined") return null;

  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value ? JSON.parse(value) : null;
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function storeAuth(auth) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(auth));
}

export function clearStoredAuth() {
  window.localStorage.removeItem(STORAGE_KEY);
}

export function getRoleHome(role) {
  return role === "CUSTOMER"
    ? "/customer"
    : role === "DRIVER"
      ? "/driver"
      : "/admin";
}
