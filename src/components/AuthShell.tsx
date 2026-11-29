import type { ReactNode } from "react";
import { BackgroundDecorations } from "@/components/BackgroundDecorations";

interface AuthShellProps {
  maxWidthClass?: string;
  children: ReactNode;
  toast?: string | null;
}

/**
 * Shared full-viewport dark glassmorphic layout used across auth routes.
 */
export function AuthShell({
  maxWidthClass = "max-w-[394px]",
  children,
  toast,
}: AuthShellProps) {
  return (
    <div className="scene-bg relative flex min-h-dvh w-full items-center justify-center overflow-x-hidden overflow-y-auto px-4 py-8 sm:py-10">
      <BackgroundDecorations />

      <main className={`relative z-10 my-auto w-full ${maxWidthClass}`}>
        {/* Dual-tone ambient aura behind the card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-3.5 right-[25%] bottom-[30%] -left-3.5 -z-10 rounded-[28px] blur-[44px]"
          style={{
            background:
              "radial-gradient(circle at 30% 25%, rgba(34, 211, 238, 0.22), transparent 72%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[25%] -right-3.5 -bottom-3.5 left-[25%] -z-10 rounded-[28px] blur-[44px]"
          style={{
            background:
              "radial-gradient(circle at 75% 75%, rgba(168, 85, 247, 0.22), transparent 72%)",
          }}
        />

        <section className="auth-card-border relative rounded-[18px] bg-linear-to-b from-[#171f32]/74 to-[#0d101e]/88 px-5 pt-7 pb-6 shadow-[0_24px_60px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-[22px] sm:px-8 sm:pt-9 sm:pb-[30px]">
          {children}
        </section>
      </main>

      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed bottom-5 left-1/2 z-20 max-w-[calc(100vw-2rem)] -translate-x-1/2 rounded-[10px] border border-sky-400/35 bg-slate-900/92 px-[18px] py-[11px] text-center text-[13px] font-medium text-slate-50 shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-[14px] transition duration-200 sm:bottom-6 sm:whitespace-nowrap ${
          toast ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
        }`}
      >
        {toast}
      </div>
    </div>
  );
}
