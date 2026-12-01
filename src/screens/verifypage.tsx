import Link from "next/link";
import { WatchGraphic } from "@/components/WatchGraphic";
import { VerifyPhoneCard } from "@/components/VerifyPhoneCard";

const HIGHLIGHTS = [
  "Track orders live",
  "Free delivery over ₹999",
  "7-day easy returns",
];

export function VerifyPage({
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
  return (
    <main className="studio-backdrop relative flex min-h-screen w-full items-center justify-center overflow-hidden px-6 py-12 sm:px-10 lg:px-16">
      <div className="mx-auto grid w-full max-w-[1140px] items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10">
        {/* Left Brand & Smartwatch Column */}
        <section className="flex flex-col justify-between">
          <div>
            <Link href="/" className="inline-block text-[22px] font-semibold tracking-[0.04em] text-white">
              NKT
            </Link>

            <h1 className="mt-14 max-w-[460px] text-[36px] font-semibold leading-[1.12] tracking-[-0.028em] text-white sm:text-[44px] lg:mt-16 lg:text-[48px]">
              Everything you love,
              <br />
              delivered fast.
            </h1>

            <div className="mt-9 flex flex-col items-start gap-3">
              {HIGHLIGHTS.map((label) => (
                <span
                  key={label}
                  className="inline-flex items-center rounded-full border border-white/22 bg-white/[0.05] px-4 py-1.5 text-[13px] font-medium text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-sm"
                >
                  {label}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-6 flex justify-center lg:-mt-16 lg:justify-end lg:pr-4">
            <WatchGraphic className="h-auto w-[210px] sm:w-[240px] lg:w-[255px]" />
          </div>
        </section>

        {/* Right Glassmorphic Phone Verification Column */}
        <section className="flex justify-center lg:justify-end">
          <VerifyPhoneCard
            initialName={initialName}
            initialEmail={initialEmail}
            initialPhone={initialPhone}
            redirectTo={redirectTo}
          />
        </section>
      </div>
    </main>
  );
}

