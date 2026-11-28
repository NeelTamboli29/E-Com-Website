"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  clearStoredAuthUser,
  getServerAuthSnapshot,
  getStoredAuthUser,
  setStoredAuthUser,
  subscribeAuthUser,
} from "@/lib/auth-state";
import {
  ArrowLeft,
  Box,
  Check,
  CircleDollarSign,
  Heart,
  LogOut,
  MapPin,
  Pencil,
  Plus,
  Truck,
} from "lucide-react";

type ProfileTab = "info" | "addresses" | "orders" | "signout";

interface AddressItem {
  id: string;
  label: string;
  recipient: string;
  line1: string;
  cityLine: string;
  phone: string;
  isDefault: boolean;
}

const INITIAL_ADDRESSES: AddressItem[] = [
  {
    id: "addr-1",
    label: "Home",
    recipient: "Alex Rivera",
    line1: "42 Indiranagar 100 Feet Rd, Apt 5B",
    cityLine: "Bengaluru, KA 560038",
    phone: "+91 98•••• ••210",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Studio",
    recipient: "Alex Rivera",
    line1: "18 Koramangala 4th Block, Tech Park",
    cityLine: "Bengaluru, KA 560034",
    phone: "+91 98•••• ••210",
    isDefault: false,
  },
];

const RECENT_ORDERS = [
  {
    id: "NKT-84920",
    item: "NKT Studio headphones",
    date: "26 Nov 2026",
    total: "₹4,999",
    status: "In Transit",
  },
  {
    id: "NKT-84315",
    item: "NKT Watch",
    date: "21 Nov 2026",
    total: "₹6,499",
    status: "In Transit",
  },
  {
    id: "NKT-81004",
    item: "NKT Carry bag",
    date: "04 Nov 2026",
    total: "₹1,999",
    status: "Delivered",
  },
];

function AvatarPortrait() {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full bg-[#090a0f]" aria-hidden="true">
      <defs>
        <radialGradient id="avatarBg" cx="50%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#1e2230" />
          <stop offset="100%" stopColor="#07080d" />
        </radialGradient>
        <linearGradient id="skinTone" x1="45" y1="30" x2="75" y2="85" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e3b190" />
          <stop offset="100%" stopColor="#b98160" />
        </linearGradient>
        <linearGradient id="hairTone" x1="40" y1="18" x2="78" y2="55" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#463325" />
          <stop offset="100%" stopColor="#1c140e" />
        </linearGradient>
        <linearGradient id="jacketTone" x1="30" y1="84" x2="90" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3f434e" />
          <stop offset="100%" stopColor="#161820" />
        </linearGradient>
      </defs>

      <rect width="120" height="120" fill="url(#avatarBg)" />
      {/* Shoulders & knit collar */}
      <path d="M18 120 C22 92, 42 84, 60 84 C78 84, 98 92, 102 120 Z" fill="url(#jacketTone)" />
      <path d="M44 86 L60 105 L76 86" fill="#0d0e14" />
      {/* Neck */}
      <rect x="50" y="68" width="20" height="22" rx="8" fill="#b47c5b" />
      {/* Face */}
      <path d="M39 48 C39 30, 81 30, 81 48 C81 69, 71 79, 60 79 C49 79, 39 69, 39 48 Z" fill="url(#skinTone)" />
      {/* Hair */}
      <path
        d="M37 46 C35 28, 48 16, 62 18 C75 16, 86 27, 83 47 C80 35, 72 30, 60 31 C48 30, 41 36, 37 46 Z"
        fill="url(#hairTone)"
      />
      {/* Subtle brows & eyes */}
      <path d="M45 47 Q50 45 55 47" stroke="#241811" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M65 47 Q70 45 75 47" stroke="#241811" strokeWidth="2" strokeLinecap="round" fill="none" />
      <circle cx="50" cy="51" r="2" fill="#1b1410" />
      <circle cx="70" cy="51" r="2" fill="#1b1410" />
      {/* Nose & mouth */}
      <path d="M60 51 L59 61 L62 62" stroke="#996447" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M53 68 Q60 71 67 68" stroke="#7c4b34" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function ProfileView() {
  const router = useRouter();
  const storedUser = useSyncExternalStore(
    subscribeAuthUser,
    getStoredAuthUser,
    getServerAuthSnapshot
  );
  const [activeTab, setActiveTab] = useState<ProfileTab>("signout");
  const [draftName, setDraftName] = useState<string | null>(null);
  const [draftEmail, setDraftEmail] = useState<string | null>(null);
  const [phone, setPhone] = useState("+91 98•••• ••210");
  const [editingProfile, setEditingProfile] = useState(false);
  const [addresses, setAddresses] = useState<AddressItem[]>(INITIAL_ADDRESSES);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const name = draftName ?? storedUser?.name ?? "Alex Rivera";
  const email = draftEmail ?? storedUser?.email ?? "alex.rivera@example.com";

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? null : curr));
    }, 2500);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setStoredAuthUser({
      name: name.trim() || "Alex Rivera",
      email: email.trim() || "alex.rivera@example.com",
    });
    setDraftName(null);
    setDraftEmail(null);
    setEditingProfile(false);
    flashStatus("Profile details updated");
  };

  const handleSetDefaultAddress = (id: string) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    flashStatus("Default delivery address updated");
  };

  const handleConfirmSignOut = async () => {
    setSigningOut(true);
    clearStoredAuthUser();
    await new Promise((resolve) => setTimeout(resolve, 400));
    router.push("/signup?mode=signin");
  };

  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#08090e] px-4 py-10 sm:px-6">
      {/* Subtle cyan/violet ambient glows matching reference */}
      <div className="pointer-events-none absolute -left-24 top-12 h-80 w-80 rounded-full bg-cyan-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-purple-600/12 blur-[130px]" />

      <div className="relative z-10 w-full max-w-[740px]">
        <div className="mb-4 flex items-center justify-between px-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to NKT Store
          </Link>
          <Link href="/" className="text-sm font-semibold tracking-[0.06em] text-zinc-300 hover:text-white">
            NKT
          </Link>
        </div>

        {/* Gradient-bordered main dark profile shell */}
        <div className="rounded-[24px] bg-gradient-to-br from-cyan-400/55 via-slate-500/25 to-purple-500/55 p-[1px] shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
          <div className="rounded-[23px] bg-[#11131d]/95 p-6 backdrop-blur-2xl sm:p-8">
            {/* Profile Header */}
            <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              <div className="h-28 w-28 shrink-0 rounded-full bg-gradient-to-tr from-cyan-400 via-sky-400 to-purple-500 p-[2.5px] shadow-[0_0_28px_rgba(56,189,248,0.28)]">
                <div className="h-full w-full overflow-hidden rounded-full bg-[#090a0f]">
                  <AvatarPortrait />
                </div>
              </div>

              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <h1 className="text-[26px] font-bold tracking-tight text-white sm:text-[28px]">
                    {name}
                  </h1>
                  <span className="rounded-full border border-amber-500/45 bg-amber-500/10 px-3 py-0.5 text-[12px] font-medium text-amber-400">
                    VIP Member
                  </span>
                </div>

                <p className="mt-1 text-[14px] text-zinc-400">{email}</p>

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProfile((prev) => !prev);
                      setActiveTab("info");
                    }}
                    className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.06] px-3.5 py-1.5 text-[13px] font-medium text-white transition hover:border-white/25 hover:bg-white/[0.12]"
                  >
                    <Pencil className="h-3.5 w-3.5 text-zinc-300" />
                    Edit Profile
                  </button>
                  {statusMessage && (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                      <Check className="h-3.5 w-3.5" />
                      {statusMessage}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* 3 Stat Cards */}
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between text-[13px] text-zinc-400">
                  <span>Active Orders</span>
                  <Box className="h-4 w-4 text-zinc-400" />
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <span className="text-[26px] font-bold leading-none text-white">2</span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
                    <Truck className="h-3 w-3" />
                    In Transit
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between text-[13px] text-zinc-400">
                  <span>Wishlist</span>
                  <Heart className="h-4 w-4 text-zinc-400" />
                </div>
                <div className="mt-3">
                  <span className="text-[26px] font-bold leading-none text-white">14</span>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between text-[13px] text-zinc-400">
                  <span>Reward Points</span>
                  <CircleDollarSign className="h-4 w-4 text-zinc-400" />
                </div>
                <div className="mt-3">
                  <span className="text-[26px] font-bold leading-none text-white">2,450</span>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0c0e16] p-1.5">
              <button
                type="button"
                onClick={() => setActiveTab("info")}
                className={`flex-1 rounded-lg px-3 py-2 text-[13px] font-medium transition ${
                  activeTab === "info"
                    ? "bg-white/[0.09] text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Personal Info
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("addresses")}
                className={`flex-1 rounded-lg px-3 py-2 text-[13px] font-medium transition ${
                  activeTab === "addresses"
                    ? "bg-white/[0.09] text-white"
                    : "text-zinc-200 hover:text-white"
                }`}
              >
                Saved Addresses
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("orders")}
                className={`flex-1 rounded-lg px-3 py-2 text-[13px] font-medium transition ${
                  activeTab === "orders"
                    ? "bg-white/[0.09] text-white"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                Recent Orders
              </button>

              <button
                type="button"
                onClick={() => setActiveTab("signout")}
                className={`rounded-lg px-4 py-2 text-[13px] font-medium transition ${
                  activeTab === "signout"
                    ? "border border-sky-500/45 bg-sky-500/15 text-sky-400"
                    : "border border-transparent text-zinc-400 hover:text-sky-300"
                }`}
              >
                Sign Out
              </button>
            </div>

            {/* Active Tab Panel */}
            <div className="mt-6">
              {activeTab === "signout" && (
                <div className="rounded-2xl border border-rose-500/20 bg-white/[0.02] px-6 py-9 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-rose-500/25 bg-rose-500/12 text-rose-400">
                    <LogOut className="h-5 w-5" />
                  </div>
                  <h2 className="mt-4 text-[18px] font-semibold text-white">
                    Sign out of your account?
                  </h2>
                  <p className="mx-auto mt-1.5 max-w-sm text-[13px] leading-relaxed text-zinc-400">
                    Your cart items and VIP rewards will remain safely synced for your next visit.
                  </p>

                  <div className="mt-6 flex items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => setActiveTab("orders")}
                      className="rounded-xl border border-white/15 bg-white/[0.06] px-5 py-2.5 text-[13px] font-medium text-white transition hover:bg-white/[0.12]"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={signingOut}
                      onClick={() => void handleConfirmSignOut()}
                      className="rounded-xl bg-gradient-to-r from-rose-500 via-pink-500 to-purple-600 px-5 py-2.5 text-[13px] font-semibold text-white shadow-[0_6px_24px_rgba(236,72,153,0.35)] transition hover:brightness-110 disabled:opacity-60"
                    >
                      {signingOut ? "Signing out..." : "Confirm Sign Out"}
                    </button>
                  </div>
                </div>
              )}

              {activeTab === "info" && (
                <form
                  onSubmit={handleSaveProfile}
                  className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.02] p-6"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-white">Personal Information</h2>
                    {!editingProfile && (
                      <button
                        type="button"
                        onClick={() => setEditingProfile(true)}
                        className="text-xs font-medium text-cyan-300 hover:underline"
                      >
                        Edit fields
                      </button>
                    )}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Full Name</label>
                      <input
                        disabled={!editingProfile}
                        value={name}
                        onChange={(e) => setDraftName(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 disabled:opacity-75"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Email</label>
                      <input
                        disabled={!editingProfile}
                        type="email"
                        value={email}
                        onChange={(e) => setDraftEmail(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 disabled:opacity-75"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Verified Phone</label>
                      <input
                        disabled={!editingProfile}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400/60 disabled:opacity-75"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-zinc-400">Membership Tier</label>
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-sm font-medium text-amber-300">
                        VIP Member &bull; 2,450 pts
                      </div>
                    </div>
                  </div>

                  {editingProfile && (
                    <div className="flex justify-end gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDraftName(null);
                          setDraftEmail(null);
                          setEditingProfile(false);
                        }}
                        className="rounded-xl border border-white/15 px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.06]"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="rounded-xl bg-gradient-to-r from-cyan-400 to-purple-500 px-4 py-2 text-xs font-semibold text-zinc-950"
                      >
                        Save Changes
                      </button>
                    </div>
                  )}
                </form>
              )}

              {activeTab === "addresses" && (
                <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-white">Saved Addresses</h2>
                    <button
                      type="button"
                      onClick={() => flashStatus("Address synced with checkout")}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.1]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add Address
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {addresses.map((addr) => (
                      <div
                        key={addr.id}
                        className={`rounded-xl border p-4 transition ${
                          addr.isDefault
                            ? "border-cyan-400/40 bg-cyan-500/5"
                            : "border-white/10 bg-white/[0.02]"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                            <MapPin className="h-3.5 w-3.5 text-cyan-300" />
                            {addr.label}
                          </span>
                          {addr.isDefault ? (
                            <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-semibold text-cyan-300">
                              Default
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSetDefaultAddress(addr.id)}
                              className="text-[11px] text-zinc-400 hover:text-white"
                            >
                              Set default
                            </button>
                          )}
                        </div>
                        <p className="mt-2 text-xs text-zinc-300">{addr.line1}</p>
                        <p className="text-xs text-zinc-400">{addr.cityLine}</p>
                        <p className="mt-1.5 text-[11px] text-zinc-500">{addr.phone}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === "orders" && (
                <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.02] p-6">
                  <h2 className="text-base font-semibold text-white">Recent Orders</h2>
                  <div className="space-y-2.5">
                    {RECENT_ORDERS.map((order) => (
                      <div
                        key={order.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
                      >
                        <div>
                          <p className="text-sm font-medium text-white">{order.item}</p>
                          <p className="text-xs text-zinc-400">
                            {order.id} &bull; {order.date}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                              order.status === "In Transit"
                                ? "border border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                                : "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                            }`}
                          >
                            {order.status}
                          </span>
                          <span className="text-sm font-semibold text-white">{order.total}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

