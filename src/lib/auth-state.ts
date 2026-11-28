export interface NktAuthUser {
  name: string;
  email: string;
}

const AUTH_STORAGE_KEY = "nkt_auth_user";
export const AUTH_CHANGE_EVENT = "nkt-auth-change";

let cachedRaw: string | null = null;
let cachedUser: NktAuthUser | null = null;

export function getStoredAuthUser(): NktAuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw === cachedRaw) return cachedUser;
    cachedRaw = raw;
    if (!raw) {
      cachedUser = null;
      return null;
    }
    const parsed = JSON.parse(raw) as Partial<NktAuthUser>;
    if (typeof parsed.name === "string" && typeof parsed.email === "string") {
      cachedUser = { name: parsed.name, email: parsed.email };
      return cachedUser;
    }
    cachedUser = null;
    return null;
  } catch {
    cachedUser = null;
    return null;
  }
}

export function getServerAuthSnapshot(): NktAuthUser | null {
  return null;
}

export function subscribeAuthUser(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(AUTH_CHANGE_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(AUTH_CHANGE_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function setStoredAuthUser(user: NktAuthUser): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(user);
    window.localStorage.setItem(AUTH_STORAGE_KEY, raw);
    cachedRaw = raw;
    cachedUser = user;
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function clearStoredAuthUser(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
    cachedRaw = null;
    cachedUser = null;
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  } catch {
    // ignore storage errors
  }
}
