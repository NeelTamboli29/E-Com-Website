"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ApiError,
  BackendOrder,
  apiCancelOrder,
  apiGetMe,
  apiListOrders,
} from "@/lib/api";
import {
  clearStoredAuthUser,
  getServerAuthSnapshot,
  getStoredAuthUser,
  setStoredAuthUser,
  subscribeAuthUser,
} from "@/lib/auth-state";
import {
  AddressItem,
  getServerAddressesSnapshot,
  getServerWishlistSnapshot,
  getStoredAddresses,
  getStoredWishlist,
  setStoredAddresses,
  subscribePrefs,
} from "@/lib/store-prefs";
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

function formatInr(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function formatOrderDate(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getOrderStatusStyle(status: string) {
  if (status === "delivered") {
    return "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300";
  }
  if (status === "cancelled") {
    return "border border-rose-500/30 bg-rose-500/10 text-rose-300";
  }
  return "border border-cyan-500/30 bg-cyan-500/10 text-cyan-300";
}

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
      <path d="M18 120 C22 92, 42 84, 60 84 C78 84, 98 92, 102 120 Z" fill="url(#jacketTone)" />
      <path d="M44 86 L60 105 L76 86" fill="#0d0e14" />
      <rect x="50" y="68" width="20" height="22" rx="8" fill="#b47c5b" />
      <path d="M39 48 C39 30, 81 30, 81 48 C81 69, 71 79, 60 79 C49 79, 39 69, 39 48 Z" fill="url(#skinTone)" />
      <path
        d="M37 46 C35 28, 48 16, 62 18 C75 16, 86 27, 83 47 C80 35, 72 30, 60 31 C48 30, 41 36, 37 46 Z"
        fill="url(#hairTone)"
      />
      <path d="M45 47 Q50 45 55 47" stroke="#241811" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M65 47 Q70 45 75 47" stroke="#241811" strokeWidth="2" strokeLinecap="round" fill="none" />
      <circle cx="50" cy="51" r="2" fill="#1b1410" />
      <circle cx="70" cy="51" r="2" fill="#1b1410" />
      <path d="M60 51 L59 61 L62 62" stroke="#996447" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M53 68 Q60 71 67 68" stroke="#7c4b34" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function ProfileView({ initialTab }: { initialTab?: ProfileTab }) {
  const router = useRouter();
  const storedUser = useSyncExternalStore(
    subscribeAuthUser,
    getStoredAuthUser,
    getServerAuthSnapshot
  );
  const wishlist = useSyncExternalStore(
    subscribePrefs,
    getStoredWishlist,
    getServerWishlistSnapshot
  );
  const addresses = useSyncExternalStore(
    subscribePrefs,
    getStoredAddresses,
    getServerAddressesSnapshot
  );

  const [activeTab, setActiveTab] = useState<ProfileTab>(initialTab ?? "orders");
  const [draftName, setDraftName] = useState<string | null>(null);
  const [draftEmail, setDraftEmail] = useState<string | null>(null);
  const [phone, setPhone] = useState("+91 98•••• ••210");
  const [editingProfile, setEditingProfile] = useState(false);
  const [addingAddress, setAddingAddress] = useState(false);
  const [newAddrLabel, setNewAddrLabel] = useState("");
  const [newAddrLine1, setNewAddrLine1] = useState("");
  const [newAddrCity, setNewAddrCity] = useState("");
  const [newAddrPhone, setNewAddrPhone] = useState("");
  const [orders, setOrders] = useState<BackendOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  const accessToken = storedUser?.accessToken;

  useEffect(() => {
    if (!accessToken) return;
    let active = true;

    Promise.resolve().then(() => {
      if (!active) return;
      setOrdersLoading(true);
      setOrdersError(null);
    });

    Promise.all([apiGetMe(accessToken), apiListOrders()])
      .then(([me, orderRes]) => {
        if (!active) return;
        const current = getStoredAuthUser();
        if (
          current &&
          (current.name !== me.name ||
            current.email !== me.email ||
            current.user_id !== me.user_id ||
            current.role !== me.role)
        ) {
          setStoredAuthUser({ ...me, accessToken: current.accessToken });
        }
        setOrders([...orderRes.results].reverse());
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError) {
          setOrdersError(err.message);
        } else {
          setOrdersError("Could not load orders from store-backend.");
        }
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });

    return () => {
      active = false;
    };
  }, [accessToken]);

  const name = draftName ?? storedUser?.name ?? "NKT Member";
  const email = draftEmail ?? storedUser?.email ?? "";

  const activeOrderCount = orders.filter(
    (o) => o.status !== "delivered" && o.status !== "cancelled"
  ).length;
  const rewardPoints = orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + Math.floor(o.pricing_summary.grand_total / 10), 100);

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => {
      setStatusMessage((curr) => (curr === msg ? null : curr));
    }, 2500);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!storedUser) return;
    setStoredAuthUser({
      ...storedUser,
      name: name.trim() || storedUser.name,
      email: email.trim() || storedUser.email,
    });
    setDraftName(null);
    setDraftEmail(null);
    setEditingProfile(false);
    flashStatus("Profile details updated");
  };

  const handleSetDefaultAddress = (id: string) => {
    setStoredAddresses(addresses.map((a) => ({ ...a, isDefault: a.id === id })));
    flashStatus("Default delivery address updated");
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddrLabel.trim() || !newAddrLine1.trim() || !newAddrCity.trim()) return;
    const item: AddressItem = {
      id: `addr-${Date.now()}`,
      label: newAddrLabel.trim(),
      recipient: name,
      line1: newAddrLine1.trim(),
      cityLine: newAddrCity.trim(),
      phone: newAddrPhone.trim() || phone,
      isDefault: false,
    };
    setStoredAddresses([...addresses, item]);
    setNewAddrLabel("");
    setNewAddrLine1("");
    setNewAddrCity("");
    setNewAddrPhone("");
    setAddingAddress(false);
    flashStatus("Address saved for checkout");
  };

  const handleCancelOrder = async (orderId: string) => {
    setCancellingId(orderId);
    try {
      const updated = await apiCancelOrder(orderId);
      setOrders((prev) => prev.map((o) => (o.order_id === orderId ? updated : o)));
      flashStatus(`Order ${orderId} cancelled`);
    } catch (err) {
      flashStatus(err instanceof ApiError ? err.message : "Unable to cancel order");
    } finally {
      setCancellingId(null);
    }
  };

  const handleConfirmSignOut = async () => {
    setSigningOut(true);
    clearStoredAuthUser();
    await new Promise((resolve) => setTimeout(resolve, 250));
    router.push("/signup?mode=signin");
  };

  if (!storedUser) {
    return (
      <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#08090e] px-4 py-10 sm:px-6">
        <div className="pointer-events-none absolute -left-24 top-12 h-80 w-80 rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="pointer-events-none absolute -right-24 bottom-10 h-96 w-96 rounded-full bg-purple-600/12 blur-[130px]" />

        <div className="relative z-10 w-full max-w-[460px] rounded-[24px] bg-gradient-to-br from-cyan-400/55 via-slate-500/25 to-purple-500/55 p-[1px] shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
          <div className="rounded-[23px] bg-[#11131d]/95 p-8 text-center backdrop-blur-2xl">
            <h1 className="text-2xl font-bold text-white">Sign in to view your profile</h1>
            <p className="mt-2 text-sm text-zinc-400">
              Access your NKT account details, saved delivery addresses, and live order history.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/signup?mode=signin"
                className="flex-1 rounded-full bg-gradient-to-b from-white via-zinc-100 to-zinc-300 py-3 text-sm font-semibold text-zinc-950"
              >
                Sign in
              </Link>
              <Link
                href="/"
                className="flex-1 rounded-full border border-white/20 bg-white/[0.05] py-3 text-sm font-medium text-white hover:bg-white/[0.1]"
              >
                Back to store
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#08090e] px-4 py-10 sm:px-6">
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
                  <span className="rounded-full border border-amber-500/45 bg-amber-500/10 px-3 py-0.5 text-[12px] font-medium capitalize text-amber-400">
                    {storedUser.role}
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
                  <span className="text-[26px] font-bold leading-none text-white">
                    {activeOrderCount}
                  </span>
                  {activeOrderCount > 0 && (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
                      <Truck className="h-3 w-3" />
                      Active
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between text-[13px] text-zinc-400">
                  <span>Wishlist</span>
                  <Heart className="h-4 w-4 text-zinc-400" />
                </div>
                <div className="mt-3">
                  <span className="text-[26px] font-bold leading-none text-white">
                    {wishlist.length}
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <div className="flex items-center justify-between text-[13px] text-zinc-400">
                  <span>Reward Points</span>
                  <CircleDollarSign className="h-4 w-4 text-zinc-400" />
                </div>
                <div className="mt-3">
                  <span className="text-[26px] font-bold leading-none text-white">
                    {rewardPoints.toLocaleString("en-IN")}
                  </span>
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
                    : "text-zinc-400 hover:text-zinc-200"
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
                    Your cart items and orders remain saved in store-backend for your next visit.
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
                      <label className="mb-1 block text-xs text-zinc-400">Account ID</label>
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-sm font-medium text-amber-300">
                        {storedUser.user_id || "member"} &bull; {rewardPoints.toLocaleString("en-IN")} pts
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
                      onClick={() => setAddingAddress((prev) => !prev)}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.1]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {addingAddress ? "Close" : "Add Address"}
                    </button>
                  </div>

                  {addingAddress && (
                    <form
                      onSubmit={handleAddAddress}
                      className="grid gap-3 rounded-xl border border-white/15 bg-white/[0.03] p-4 sm:grid-cols-2"
                    >
                      <input
                        required
                        value={newAddrLabel}
                        onChange={(e) => setNewAddrLabel(e.target.value)}
                        placeholder="Label (e.g. Office)"
                        className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-white outline-none focus:border-cyan-400/60"
                      />
                      <input
                        value={newAddrPhone}
                        onChange={(e) => setNewAddrPhone(e.target.value)}
                        placeholder="Phone (+91 ...)"
                        className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-white outline-none focus:border-cyan-400/60"
                      />
                      <input
                        required
                        value={newAddrLine1}
                        onChange={(e) => setNewAddrLine1(e.target.value)}
                        placeholder="Street address"
                        className="sm:col-span-2 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-white outline-none focus:border-cyan-400/60"
                      />
                      <input
                        required
                        value={newAddrCity}
                        onChange={(e) => setNewAddrCity(e.target.value)}
                        placeholder="City, State, PIN"
                        className="sm:col-span-2 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs text-white outline-none focus:border-cyan-400/60"
                      />
                      <div className="sm:col-span-2 flex justify-end">
                        <button
                          type="submit"
                          className="rounded-lg bg-gradient-to-r from-cyan-400 to-purple-500 px-4 py-1.5 text-xs font-semibold text-zinc-950"
                        >
                          Save Address
                        </button>
                      </div>
                    </form>
                  )}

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
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-white">Recent Orders</h2>
                    <span className="text-xs text-zinc-400">{orders.length} total</span>
                  </div>

                  {ordersLoading ? (
                    <p className="py-6 text-center text-xs text-zinc-400">Loading your orders...</p>
                  ) : ordersError ? (
                    <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
                      {ordersError}
                    </p>
                  ) : orders.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/12 p-6 text-center">
                      <p className="text-xs text-zinc-400">You haven&apos;t placed any orders yet.</p>
                      <Link
                        href="/"
                        className="mt-3 inline-block rounded-full border border-white/20 bg-white/[0.06] px-4 py-1.5 text-xs font-medium text-white hover:bg-white/[0.12]"
                      >
                        Browse products
                      </Link>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {orders.map((order) => {
                        const summaryTitle = order.items
                          .map((i) => (i.quantity > 1 ? `${i.title} × ${i.quantity}` : i.title))
                          .join(", ");
                        const canCancel =
                          order.status !== "shipped" &&
                          order.status !== "delivered" &&
                          order.status !== "cancelled";

                        return (
                          <div
                            key={order.order_id}
                            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-white">{summaryTitle}</p>
                              <p className="text-xs text-zinc-400">
                                {order.order_id} &bull; {formatOrderDate(order.created_at)}
                              </p>
                              <p className="mt-0.5 truncate text-[11px] text-zinc-500">
                                Ship to: {order.shipping_address}
                              </p>
                            </div>
                            <div className="flex items-center gap-3">
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium capitalize ${getOrderStatusStyle(
                                  order.status
                                )}`}
                              >
                                {order.status}
                              </span>
                              <span className="text-sm font-semibold text-white">
                                {formatInr(order.pricing_summary.grand_total)}
                              </span>
                              {canCancel && (
                                <button
                                  type="button"
                                  disabled={cancellingId === order.order_id}
                                  onClick={() => void handleCancelOrder(order.order_id)}
                                  className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[11px] font-medium text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
                                >
                                  {cancellingId === order.order_id ? "Cancelling..." : "Cancel"}
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
