export interface NktAuthUser {
  user_id: string;
  name: string;
  email: string;
  role: string;
  accessToken: string;
}

const AUTH_STORAGE_KEY = "nkt_auth_user";
const PENDING_AUTH_STORAGE_KEY = "nkt_pending_auth_user";
export const AUTH_CHANGE_EVENT = "nkt-auth-change";

let cachedRaw: string | null = null;
let cachedUser: NktAuthUser | null = null;

function parseAuthUser(raw: string | null): NktAuthUser | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<NktAuthUser>;
    if (
      typeof parsed.name === "string" &&
      typeof parsed.email === "string" &&
      typeof parsed.accessToken === "string" &&
      parsed.accessToken.length > 0
    ) {
      return {
        user_id: typeof parsed.user_id === "string" ? parsed.user_id : "",
        name: parsed.name,
        email: parsed.email,
        role: typeof parsed.role === "string" ? parsed.role : "customer",
        accessToken: parsed.accessToken,
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function getStoredAuthUser(): NktAuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (raw === cachedRaw) return cachedUser;
    cachedRaw = raw;
    cachedUser = parseAuthUser(raw);
    return cachedUser;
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

export function setPendingAuthUser(user: NktAuthUser): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(PENDING_AUTH_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // ignore storage errors
  }
}

export function getPendingAuthUser(): NktAuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    return parseAuthUser(window.sessionStorage.getItem(PENDING_AUTH_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function clearPendingAuthUser(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(PENDING_AUTH_STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}
