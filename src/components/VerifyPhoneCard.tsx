"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import {
  clearPendingAuthUser,
  getPendingAuthUser,
  setStoredAuthUser,
} from "@/lib/auth-state";

function maskPhoneDisplay(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length >= 10) {
    const last10 = digits.slice(-10);
    return `+91 ${last10.slice(0, 2)}•••• ••${last10.slice(-3)}`;
  }
  return "+91 98•••• ••210";
}

export function VerifyPhoneCard({
  initialName,
  initialEmail,
  initialPhone,
  redirectTo,
}: {
  initialName?: string;
  initialEmail?: string;
  initialPhone?: string;
  redirectTo?: string;
}) {
  const [digits, setDigits] = useState<string[]>(["4", "8", "2", "", "", ""]);
  const [phoneDisplay, setPhoneDisplay] = useState(
    initialPhone ? maskPhoneDisplay(initialPhone) : "+91 98•••• ••210"
  );
  const [editingPhone, setEditingPhone] = useState(false);
  const [newPhone, setNewPhone] = useState(initialPhone || "");
  const [secondsLeft, setSecondsLeft] = useState(24);
  const [error, setError] = useState<string | null>(null);
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (secondsLeft <= 0 || verified) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [secondsLeft, verified]);

  const handleDigitChange = (index: number, raw: string) => {
    setError(null);
    const cleaned = raw.replace(/\D/g, "");

    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    // Handle multi-digit paste
    if (cleaned.length > 1) {
      const chars = cleaned.slice(0, 6).split("");
      setDigits((prev) => {
        const next = [...prev];
        for (let i = 0; i < 6; i += 1) {
          if (chars[i]) next[i] = chars[i];
        }
        return next;
      });
      const focusIdx = Math.min(5, chars.length);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });

    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
    if (e.key === "ArrowRight" && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const code = digits.join("");
    if (code.length < 6) {
      setError("Please enter all 6 digits to verify.");
      return;
    }

    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 350));
    const pendingUser = getPendingAuthUser();
    if (pendingUser) {
      setStoredAuthUser(pendingUser);
      clearPendingAuthUser();
    }
    setLoading(false);
    setVerified(true);
  };

  const handleResend = () => {
    if (secondsLeft > 0) return;
    setSecondsLeft(24);
    setError(null);
  };

  const handlePhoneUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newPhone.replace(/\D/g, "");
    if (cleaned.length < 10) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    setPhoneDisplay(maskPhoneDisplay(cleaned));
    setEditingPhone(false);
    setSecondsLeft(24);
    setError(null);
  };

  const formattedSeconds = `0:${String(secondsLeft).padStart(2, "0")}`;

  if (verified) {
    return (
      <div className="relative w-full max-w-[432px] rounded-[28px] border border-white/25 bg-gradient-to-b from-white/[0.085] via-white/[0.045] to-white/[0.03] p-8 text-center shadow-[0_0_65px_rgba(255,255,255,0.08),0_28px_60px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl sm:p-9">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
        <h2 className="mt-4 text-[24px] font-semibold tracking-tight text-white">
          Phone verified
        </h2>
        <p className="mt-2 text-[13px] leading-relaxed text-zinc-300/80">
          {initialName
            ? `Welcome to NKT, ${initialName.split(" ")[0]}! Your ₹100 off welcome reward is unlocked.`
            : "Your NKT account is verified and your ₹100 welcome reward is unlocked."}
          {initialEmail ? ` (${initialEmail})` : ""}
        </p>
        <Link
          href={redirectTo === "checkout" ? "/?checkout=1" : "/"}
          className="mt-7 inline-flex w-full items-center justify-center rounded-full bg-gradient-to-b from-white via-zinc-100 to-zinc-300 py-3.5 text-[15px] font-semibold text-zinc-950 shadow-[0_0_28px_rgba(255,255,255,0.28)] transition hover:brightness-105"
        >
          {redirectTo === "checkout" ? "Continue to checkout" : "Explore NKT store"}
        </Link>
      </div>
    );
  }

  return (
    <div className="relative w-full max-w-[432px] rounded-[28px] border border-white/25 bg-gradient-to-b from-white/[0.085] via-white/[0.045] to-white/[0.03] p-8 shadow-[0_0_65px_rgba(255,255,255,0.08),0_28px_60px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.22)] backdrop-blur-2xl sm:p-9">
      <div>
        <h2 className="text-[26px] font-semibold tracking-[-0.02em] text-white">
          Check your phone
        </h2>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-zinc-300/80">
          Enter the 6-digit code sent to{" "}
          <span className="font-medium text-zinc-200">{phoneDisplay}</span>.
        </p>
      </div>

      {editingPhone ? (
        <form onSubmit={handlePhoneUpdate} className="mt-6 space-y-4">
          <div>
            <label htmlFor="phone-input" className="mb-1.5 block text-[12px] font-medium text-zinc-300/90">
              Mobile number
            </label>
            <input
              id="phone-input"
              type="tel"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full rounded-[12px] border border-white/25 bg-white/[0.06] px-4 py-3 text-[14px] text-white placeholder:text-zinc-500 outline-none focus:border-white/55"
              autoFocus
            />
          </div>
          {error && (
            <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
              {error}
            </p>
          )}
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => {
                setEditingPhone(false);
                setError(null);
              }}
              className="flex-1 rounded-full border border-white/20 py-3 text-sm font-medium text-zinc-300 hover:bg-white/[0.06]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 rounded-full bg-gradient-to-b from-white via-zinc-100 to-zinc-300 py-3 text-sm font-semibold text-zinc-950 shadow-[0_0_24px_rgba(255,255,255,0.22)]"
            >
              Send code
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleVerify} className="mt-7 space-y-6">
          <div className="grid grid-cols-6 gap-2.5">
            {digits.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                maxLength={6}
                aria-label={`Verification digit ${index + 1}`}
                value={digit}
                onChange={(e) => handleDigitChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                className={`h-13 w-full rounded-[12px] border text-center text-lg font-medium text-white outline-none transition ${
                  digit
                    ? "border-white/40 bg-white/[0.09]"
                    : "border-white/20 bg-white/[0.05]"
                } focus:border-white/70 focus:bg-white/[0.11] focus:ring-2 focus:ring-white/10`}
              />
            ))}
          </div>

          {error && (
            <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-gradient-to-b from-white via-zinc-100 to-zinc-300 py-3.5 text-[15px] font-semibold text-zinc-950 shadow-[0_0_28px_rgba(255,255,255,0.28),inset_0_1px_0_rgba(255,255,255,0.95)] transition hover:brightness-105 active:scale-[0.99] disabled:opacity-60"
          >
            {loading ? "Verifying..." : "Verify and continue"}
          </button>
        </form>
      )}

      <div className="mt-5 space-y-2.5 text-center text-[12.5px] text-zinc-400">
        <div>
          {secondsLeft > 0 ? (
            <span>Resend code in {formattedSeconds}</span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              className="font-medium text-white underline underline-offset-4 hover:text-zinc-200"
            >
              Resend code
            </button>
          )}
        </div>

        <div>
          Wrong number?{" "}
          <button
            type="button"
            onClick={() => {
              setEditingPhone(true);
              setError(null);
            }}
            className="font-medium text-white underline underline-offset-4 transition hover:text-zinc-200"
          >
            Change it
          </button>
        </div>

        <div className="pt-1">
          <Link
            href="/signup"
            className="inline-flex items-center gap-1 text-[12px] text-zinc-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to sign up
          </Link>
        </div>
      </div>
    </div>
  );
}

