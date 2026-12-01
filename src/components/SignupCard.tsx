"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Eye, EyeOff } from "lucide-react";
import { ApiError, apiLogin, apiRegister } from "@/lib/api";
import { setPendingAuthUser, setStoredAuthUser } from "@/lib/auth-state";

function getPasswordStrength(password: string): number {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 4) score += 1;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;
  return Math.min(5, Math.max(1, score));
}

export function SignupCard({
  initialMode = "signup",
  redirectTo,
}: {
  initialMode?: "signup" | "signin";
  redirectTo?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"signup" | "signin">(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const strength = useMemo(() => getPasswordStrength(password), [password]);
  const activeSegments = password.length === 0 ? 4 : strength;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitted(null);

    if (mode === "signup" && fullName.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (mode === "signup" && !agreed) {
      setError("Please agree to the terms and privacy policy.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "signup") {
        await apiRegister({
          name: fullName.trim(),
          email: email.trim(),
          password,
        });
        const loginRes = await apiLogin({
          email: email.trim(),
          password,
        });
        setPendingAuthUser({
          user_id: loginRes.user.user_id,
          name: loginRes.user.name,
          email: loginRes.user.email,
          role: loginRes.user.role,
          accessToken: loginRes.access_token,
        });
        const qs = new URLSearchParams({
          name: loginRes.user.name,
          email: loginRes.user.email,
        });
        if (redirectTo) qs.set("redirect", redirectTo);
        router.push(`/verify?${qs.toString()}`);
      } else {
        const loginRes = await apiLogin({
          email: email.trim(),
          password,
        });
        setStoredAuthUser({
          user_id: loginRes.user.user_id,
          name: loginRes.user.name,
          email: loginRes.user.email,
          role: loginRes.user.role,
          accessToken: loginRes.access_token,
        });
        router.push(redirectTo === "checkout" ? "/?checkout=1" : "/");
      }
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative w-full max-w-[432px] rounded-[28px] border border-white/25 bg-gradient-to-b from-white/[0.085] via-white/[0.045] to-white/[0.03] p-8 shadow-[0_0_65px_rgba(255,255,255,0.08),0_28px_60px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl sm:p-9">
      <div className="mb-6">
        <h2 className="text-[26px] font-semibold tracking-[-0.02em] text-white">
          {mode === "signup" ? "Create your account" : "Sign in to NKT"}
        </h2>
        <p className="mt-1 text-[13px] text-zinc-300/75">
          {mode === "signup"
            ? "Join in under a minute."
            : "Welcome back. Access your orders and bag."}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === "signup" && (
          <div>
            <label htmlFor="full-name" className="mb-1.5 block text-[12px] font-medium text-zinc-300/90">
              Full name
            </label>
            <input
              id="full-name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Aarav Shah"
              className="w-full rounded-[12px] border border-white/22 bg-white/[0.05] px-4 py-3 text-[14px] text-white placeholder:text-zinc-500 outline-none transition focus:border-white/55 focus:bg-white/[0.08] focus:ring-2 focus:ring-white/10"
            />
          </div>
        )}

        <div>
          <label htmlFor="email" className="mb-1.5 block text-[12px] font-medium text-zinc-300/90">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className="w-full rounded-[12px] border border-white/22 bg-white/[0.05] px-4 py-3 text-[14px] text-white placeholder:text-zinc-500 outline-none transition focus:border-white/55 focus:bg-white/[0.08] focus:ring-2 focus:ring-white/10"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-[12px] font-medium text-zinc-300/90">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="8 characters or more"
              className="w-full rounded-[12px] border border-white/22 bg-white/[0.05] px-4 py-3 pr-10 text-[14px] text-white placeholder:text-zinc-500 outline-none transition focus:border-white/55 focus:bg-white/[0.08] focus:ring-2 focus:ring-white/10"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 transition hover:text-zinc-200"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {mode === "signup" && (
            <div className="mt-3.5 grid grid-cols-5 gap-2" aria-label="Password strength indicator">
              {[1, 2, 3, 4, 5].map((segment) => (
                <span
                  key={segment}
                  className={`h-[3px] rounded-full transition-colors duration-300 ${
                    segment <= activeSegments ? "bg-zinc-300" : "bg-white/20"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {mode === "signup" && (
          <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-[12.5px] text-zinc-300/90 select-none">
            <button
              type="button"
              role="checkbox"
              aria-checked={agreed}
              onClick={() => setAgreed((prev) => !prev)}
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-[3px] border transition ${
                agreed
                  ? "border-white bg-white text-zinc-950"
                  : "border-white/35 bg-transparent text-transparent"
              }`}
            >
              <Check className="h-3 w-3 stroke-[3]" />
            </button>
            <span>I agree to the terms and privacy policy</span>
          </label>
        )}

        {error && (
          <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
            {error}
          </p>
        )}

        {submitted && (
          <p className="rounded-lg border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
            {submitted}
          </p>
        )}

        <div className="pt-1">
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-gradient-to-b from-white via-zinc-100 to-zinc-300 py-3.5 text-[15px] font-semibold text-zinc-950 shadow-[0_0_28px_rgba(255,255,255,0.28),inset_0_1px_0_rgba(255,255,255,0.95)] transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
          >
            {loading
              ? mode === "signup"
                ? "Creating account..."
                : "Signing in..."
              : mode === "signup"
                ? "Create account"
                : "Sign in"}
          </button>
        </div>
      </form>

      {mode === "signup" && (
        <p className="mt-4 text-center text-[12px] text-zinc-400/90">
          Get ₹100 off your first order
        </p>
      )}

      <p className="mt-4 text-center text-[12.5px] text-zinc-400">
        {mode === "signup" ? "Already have an account? " : "New to NKT? "}
        <button
          type="button"
          onClick={() => {
            setMode((prev) => (prev === "signup" ? "signin" : "signup"));
            setError(null);
            setSubmitted(null);
          }}
          className="font-medium text-white underline underline-offset-4 transition hover:text-zinc-200"
        >
          {mode === "signup" ? "Sign in" : "Create account"}
        </button>
      </p>
    </div>
  );
}
