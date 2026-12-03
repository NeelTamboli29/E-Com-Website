"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const AUTH_INPUT_BASE =
  "h-11 w-full rounded-[9px] border bg-[#0e1220]/78 px-3.5 text-sm text-slate-50 placeholder:text-[#8b98ae]/85 outline-none transition duration-150 focus:bg-[#101626]/92";

export const AUTH_SUBMIT_BTN =
  "mt-1 inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-[9px] bg-linear-to-r from-[#32e4fc] via-[#52b7f9] to-[#838cf8] text-sm font-semibold tracking-[0.01em] text-[#091120] shadow-[0_6px_24px_rgba(56,189,248,0.22)] transition duration-150 hover:-translate-y-px hover:brightness-[1.07] hover:shadow-[0_10px_28px_rgba(56,189,248,0.30)] active:translate-y-0 active:brightness-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 disabled:cursor-wait disabled:opacity-85";

export interface SessionUser {
  name: string;
  email: string;
  role: string;
}

export const DEFAULT_USER: SessionUser = {
  name: "Sarah",
  email: "sarah@vortexstore.io",
  role: "Store Lead",
};

export const ASSIGNED_ROLES = [
  "Store Lead",
  "Store Manager",
  "Inventory Specialist",
  "Team Associate",
  "Admin",
] as const;

export type AssignedRole = (typeof ASSIGNED_ROLES)[number];

const SESSION_STORAGE_KEY = "vortex_admin_user";
const AUTH_TOKEN_STORAGE_KEY = "vortex_admin_token";

export function formatNameFromEmail(email: string): string {
  const local = email.split("@")[0] ?? "";
  const cleaned = local.replace(/[._-]+/g, " ").trim();
  if (!cleaned) return DEFAULT_USER.name;
  const firstWord = cleaned.split(/\s+/)[0] ?? DEFAULT_USER.name;
  return firstWord.charAt(0).toUpperCase() + firstWord.slice(1);
}

export function saveAuthToken(token: string): void {
  try {
    window.sessionStorage.setItem(AUTH_TOKEN_STORAGE_KEY, token);
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

export function readAuthToken(): string | null {
  try {
    return window.sessionStorage.getItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveSessionUser(user: SessionUser): void {
  try {
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

export function readSessionUser(): SessionUser | null {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SessionUser>;
    if (
      typeof parsed.name === "string" &&
      typeof parsed.email === "string" &&
      typeof parsed.role === "string"
    ) {
      return {
        name: parsed.name,
        email: parsed.email,
        role: parsed.role,
      };
    }
  } catch {
    // Ignore malformed session payload.
  }
  return null;
}

export function clearSessionUser(): void {
  try {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    window.sessionStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

export function getInputBorderClass(hasError: boolean): string {
  return hasError
    ? "border-rose-400/65 shadow-[0_0_0_3px_rgba(251,113,133,0.10)]"
    : "border-white/8 hover:border-white/15 focus:border-sky-400/55 focus:shadow-[0_0_0_3px_rgba(56,189,248,0.12)]";
}

/**
 * Ephemeral toast notification state with automatic cleanup.
 */
export function useToast(durationMs = 3200) {
  const [toast, setToast] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const showToast = useCallback(
    (message: string) => {
      setToast(message);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setToast(null);
      }, durationMs);
    },
    [durationMs]
  );

  return { toast, showToast };
}
