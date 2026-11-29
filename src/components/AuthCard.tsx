"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthShell } from "@/components/AuthShell";
import {
  AUTH_INPUT_BASE,
  AUTH_SUBMIT_BTN,
  DEFAULT_USER,
  EMAIL_REGEX,
  formatNameFromEmail,
  getInputBorderClass,
  readSessionUser,
  saveSessionUser,
  useToast,
} from "@/components/authShared";

type SignInView = "signin" | "forgot";

interface FieldErrors {
  email?: string;
  password?: string;
}

export function AuthCard() {
  const router = useRouter();
  const [view, setView] = useState<SignInView>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const { toast, showToast } = useToast();

  function switchView(nextView: SignInView) {
    setView(nextView);
    setErrors({});
  }

  function clearFieldError(field: keyof FieldErrors) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validateForm(): boolean {
    const nextErrors: FieldErrors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      nextErrors.email = "Please enter your email address.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (view === "signin" && !password) {
      nextErrors.password = "Please enter your password.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading || !validateForm()) return;

    setIsLoading(true);
    setTimeout(() => {
      if (view === "signin") {
        const normalizedEmail = email.trim();
        const existing = readSessionUser();
        const user =
          existing && existing.email.toLowerCase() === normalizedEmail.toLowerCase()
            ? existing
            : {
                name: formatNameFromEmail(normalizedEmail),
                email: normalizedEmail,
                role: DEFAULT_USER.role,
              };
        saveSessionUser(user);
        router.push("/dashboard");
        return;
      }

      setIsLoading(false);
      showToast("Password reset link sent (frontend preview).");
    }, 650);
  }

  const isSignIn = view === "signin";

  return (
    <AuthShell maxWidthClass="max-w-[394px]" toast={toast}>
      <div key={view} className="animate-view-in">
        <header className="mb-7 text-center">
          <h1 className="text-2xl leading-[1.25] font-semibold tracking-[-0.02em] text-slate-50">
            {isSignIn ? "Sign In" : "Reset Password"}
          </h1>
          <p className="mt-2 text-[13px] leading-[1.45] text-[#8b98ae]">
            {isSignIn
              ? "Enter your credentials to access your workspace"
              : "We'll send a recovery link to your email"}
          </p>
        </header>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[18px]">
          <div className="flex flex-col">
            <label
              htmlFor="auth-email"
              className="mb-2 text-[12.5px] font-medium text-slate-200"
            >
              Email Address
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="sarah@vortexstore.io"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError("email");
              }}
              className={`${AUTH_INPUT_BASE} placeholder:text-[#ecf2fa]/72 ${getInputBorderClass(Boolean(errors.email))}`}
            />
            {errors.email && (
              <span role="alert" className="mt-1.5 text-xs leading-snug text-rose-400">
                {errors.email}
              </span>
            )}
          </div>

          {isSignIn && (
            <div className="flex flex-col">
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="auth-password"
                  className="text-[12.5px] font-medium text-slate-200"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => switchView("forgot")}
                  className="cursor-pointer text-xs font-medium text-cyan-400 transition-colors hover:text-cyan-300 hover:underline hover:underline-offset-3"
                >
                  Forgot password?
                </button>
              </div>
              <input
                id="auth-password"
                name="password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError("password");
                }}
                className={`${AUTH_INPUT_BASE} placeholder:tracking-[0.12em] placeholder:text-[#ecf2fa]/72 ${getInputBorderClass(Boolean(errors.password))}`}
              />
              {errors.password && (
                <span role="alert" className="mt-1.5 text-xs leading-snug text-rose-400">
                  {errors.password}
                </span>
              )}
            </div>
          )}

          <button type="submit" disabled={isLoading} className={AUTH_SUBMIT_BTN}>
            {isLoading && (
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-[#091120]/25 border-t-[#091120]"
              />
            )}
            <span>
              {isLoading ? "Please wait..." : isSignIn ? "Sign In" : "Send Reset Link"}
            </span>
          </button>
        </form>

        <div aria-hidden="true" className="my-6 mb-5 h-px w-full bg-white/7" />

        <footer className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-center text-[12.5px] text-[#8b98ae]">
          {isSignIn ? (
            <>
              <span>Don&apos;t have an account?</span>
              <Link
                href="/create-account"
                className="font-semibold text-cyan-400 transition-colors hover:text-cyan-300 hover:underline hover:underline-offset-3"
              >
                Create Account
              </Link>
            </>
          ) : (
            <>
              <span>Remember your password?</span>
              <button
                type="button"
                onClick={() => switchView("signin")}
                className="cursor-pointer font-semibold text-cyan-400 transition-colors hover:text-cyan-300 hover:underline hover:underline-offset-3"
              >
                Back to Sign In
              </button>
            </>
          )}
        </footer>
      </div>
    </AuthShell>
  );
}
