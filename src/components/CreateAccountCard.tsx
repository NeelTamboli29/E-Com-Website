"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { AuthShell } from "@/components/AuthShell";
import {
  ASSIGNED_ROLES,
  AUTH_INPUT_BASE,
  AUTH_SUBMIT_BTN,
  EMAIL_REGEX,
  getInputBorderClass,
  saveAuthToken,
  saveSessionUser,
  useToast,
  type AssignedRole,
} from "@/components/authShared";
import { ApiError, apiRegister } from "@/lib/api";

interface FieldErrors {
  fullName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export function CreateAccountCard() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<AssignedRole>("Store Lead");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const { toast, showToast } = useToast();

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

    if (!fullName.trim()) {
      nextErrors.fullName = "Please enter your full name.";
    }

    if (!trimmedEmail) {
      nextErrors.email = "Please enter your work email.";
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (password.length < 8) {
      nextErrors.password = "Must be at least 8 characters.";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Please repeat your password.";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isLoading || !validateForm()) return;

    setIsLoading(true);
    try {
      const { token, user } = await apiRegister({
        name: fullName.trim(),
        email: email.trim(),
        password,
        role,
      });
      saveAuthToken(token);
      saveSessionUser(user);
      router.push("/dashboard");
    } catch (error) {
      setIsLoading(false);
      const message =
        error instanceof ApiError
          ? error.message
          : "Unable to create account. Please try again.";
      showToast(message);
    }
  }

  return (
    <AuthShell maxWidthClass="max-w-[446px]" toast={toast}>
      <div className="animate-view-in">
        <header className="mb-7 text-center">
          <h1 className="text-2xl leading-[1.25] font-bold tracking-[-0.02em] text-slate-50">
            Create Account
          </h1>
          <p className="mt-2 text-[13px] leading-[1.45] text-[#8b98ae]">
            Register your store team credentials to get started
          </p>
        </header>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-[18px]">
          <div className="flex flex-col">
            <label
              htmlFor="signup-name"
              className="mb-2 text-[12.5px] font-medium text-slate-200"
            >
              Full Name
            </label>
            <input
              id="signup-name"
              name="fullName"
              type="text"
              autoComplete="name"
              placeholder="Sarah Jenkins"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                clearFieldError("fullName");
              }}
              className={`${AUTH_INPUT_BASE} ${getInputBorderClass(Boolean(errors.fullName))}`}
            />
            {errors.fullName && (
              <span role="alert" className="mt-1.5 text-xs leading-snug text-rose-400">
                {errors.fullName}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="flex flex-col">
              <label
                htmlFor="signup-email"
                className="mb-2 text-[12.5px] font-medium text-slate-200"
              >
                Work Email
              </label>
              <input
                id="signup-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@vortexstore.io"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  clearFieldError("email");
                }}
                className={`${AUTH_INPUT_BASE} ${getInputBorderClass(Boolean(errors.email))}`}
              />
              {errors.email && (
                <span role="alert" className="mt-1.5 text-xs leading-snug text-rose-400">
                  {errors.email}
                </span>
              )}
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="signup-role"
                className="mb-2 text-[12.5px] font-medium text-slate-200"
              >
                Assigned Role
              </label>
              <div className="relative">
                <select
                  id="signup-role"
                  name="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as AssignedRole)}
                  className={`${AUTH_INPUT_BASE} cursor-pointer appearance-none pr-9 font-medium ${getInputBorderClass(false)}`}
                >
                  {ASSIGNED_ROLES.map((item) => (
                    <option
                      key={item}
                      value={item}
                      className="bg-[#101626] text-slate-100"
                    >
                      {item}
                    </option>
                  ))}
                </select>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 16 16"
                  fill="none"
                  className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-200"
                >
                  <path
                    d="M4 6l4 4 4-4"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div className="flex flex-col">
              <label
                htmlFor="signup-password"
                className="mb-2 text-[12.5px] font-medium text-slate-200"
              >
                Password
              </label>
              <input
                id="signup-password"
                name="password"
                type="password"
                autoComplete="new-password"
                placeholder="Create password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  clearFieldError("password");
                }}
                className={`${AUTH_INPUT_BASE} ${getInputBorderClass(Boolean(errors.password))}`}
              />
              {errors.password && (
                <span role="alert" className="mt-1.5 text-xs leading-snug text-rose-400">
                  {errors.password}
                </span>
              )}
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="signup-confirm-password"
                className="mb-2 text-[12.5px] font-medium text-slate-200"
              >
                Confirm Password
              </label>
              <input
                id="signup-confirm-password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                placeholder="Repeat password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  clearFieldError("confirmPassword");
                }}
                className={`${AUTH_INPUT_BASE} ${getInputBorderClass(Boolean(errors.confirmPassword))}`}
              />
              {errors.confirmPassword && (
                <span role="alert" className="mt-1.5 text-xs leading-snug text-rose-400">
                  {errors.confirmPassword}
                </span>
              )}
            </div>
          </div>

          <button type="submit" disabled={isLoading} className={AUTH_SUBMIT_BTN}>
            {isLoading && (
              <span
                aria-hidden="true"
                className="h-4 w-4 animate-spin rounded-full border-2 border-[#091120]/25 border-t-[#091120]"
              />
            )}
            <span>{isLoading ? "Please wait..." : "Create Account"}</span>
          </button>
        </form>

        <div aria-hidden="true" className="my-6 mb-5 h-px w-full bg-white/7" />

        <footer className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 text-center text-[12.5px] text-[#8b98ae]">
          <span>Already have an account?</span>
          <Link
            href="/"
            className="font-semibold text-cyan-400 transition-colors hover:text-cyan-300 hover:underline hover:underline-offset-3"
          >
            Sign In
          </Link>
        </footer>
      </div>
    </AuthShell>
  );
}
