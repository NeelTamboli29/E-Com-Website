"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Heart, Minus, Plus, Search, ShoppingBag, Trash2, User, X } from "lucide-react";
import {
  getServerAuthSnapshot,
  getStoredAuthUser,
  subscribeAuthUser,
} from "@/lib/auth-state";
import { HeadphonesGraphic } from "@/components/HeadphonesGraphic";
import { WatchGraphic } from "@/components/WatchGraphic";
import { CarryBagGraphic } from "@/components/CarryBagGraphic";
import { OrbGraphic } from "@/components/OrbGraphic";

type CategoryId = "all" | "audio" | "wearables" | "bags" | "accessories";

interface CatalogProduct {
  id: string;
  name: string;
  subtitle: string;
  priceInr: number;
  category: Exclude<CategoryId, "all">;
  badge?: string;
}

const PRODUCTS: CatalogProduct[] = [
  {
    id: "studio-headphones",
    name: "NKT Studio headphones",
    subtitle: "Over-ear, built for long listening",
    priceInr: 4999,
    category: "audio",
  },
  {
    id: "nkt-watch",
    name: "NKT Watch",
    subtitle: "Your day, on your wrist",
    priceInr: 6499,
    category: "wearables",
  },
  {
    id: "nkt-carry-bag",
    name: "NKT Carry bag",
    subtitle: "Light, tough and easy to pack",
    priceInr: 1999,
    category: "bags",
  },
];

const CATEGORIES: {
  id: Exclude<CategoryId, "all">;
  name: string;
}[] = [
  { id: "audio", name: "Audio" },
  { id: "wearables", name: "Wearables" },
  { id: "bags", name: "Bags and carry" },
  { id: "accessories", name: "Accessories" },
];

function formatInr(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

function ProductArt({ category, className }: { category: Exclude<CategoryId, "all">; className?: string }) {
  if (category === "audio") return <HeadphonesGraphic className={className} />;
  if (category === "wearables") return <WatchGraphic className={className} />;
  if (category === "bags") return <CarryBagGraphic className={className} />;
  return <OrbGraphic className={className} />;
}

export function HomeStorefront() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<Record<string, number>>({});
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const authUser = useSyncExternalStore(
    subscribeAuthUser,
    getStoredAuthUser,
    getServerAuthSnapshot
  );

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2400);
  };

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((p) => {
      if (selectedCategory !== "all" && selectedCategory !== "accessories" && p.category !== selectedCategory) {
        return false;
      }
      if (selectedCategory === "accessories") {
        // Accessories highlights compact carry & studio gear
        if (p.id !== "nkt-carry-bag" && p.id !== "nkt-watch") return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return p.name.toLowerCase().includes(q) || p.subtitle.toLowerCase().includes(q);
      }
      return true;
    });
  }, [selectedCategory, searchQuery]);

  const cartItems = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => {
        const product = PRODUCTS.find((p) => p.id === id);
        return product ? { product, qty } : null;
      })
      .filter((item): item is { product: CatalogProduct; qty: number } => item !== null);
  }, [cart]);

  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.product.priceInr * item.qty, 0);

  const addToCart = (product: CatalogProduct) => {
    setCart((prev) => ({ ...prev, [product.id]: (prev[product.id] ?? 0) + 1 }));
    showToast(`Added ${product.name} to cart`);
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = (prev[id] ?? 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const toggleWishlist = (id: string) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div className="studio-backdrop min-h-screen text-white">
      <div className="mx-auto max-w-[1140px] px-5 py-6 sm:px-8 lg:px-10">
        {/* Top Floating Pill Navbar */}
        <header className="sticky top-4 z-40">
          <div className="flex items-center justify-between gap-4 rounded-full border border-white/18 bg-[#141519]/80 px-5 py-2.5 shadow-[0_12px_36px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] backdrop-blur-xl">
            <div className="flex items-center gap-8">
              <Link href="/" className="text-[18px] font-semibold tracking-[0.04em] text-white">
                NKT
              </Link>

              <nav className="hidden items-center gap-6 text-[13px] text-zinc-300 md:flex">
                <a
                  href="#featured-picks"
                  onClick={() => setSelectedCategory("all")}
                  className="transition hover:text-white"
                >
                  Shop
                </a>
                <a href="#shop-by-category" className="transition hover:text-white">
                  Collections
                </a>
                <a
                  href="#featured-picks"
                  onClick={() => setSelectedCategory("all")}
                  className="transition hover:text-white"
                >
                  Deals
                </a>
                <Link href="/verify" className="transition hover:text-white">
                  Support
                </Link>
              </nav>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden items-center gap-2 rounded-full border border-white/18 bg-white/[0.04] px-3.5 py-1.5 transition focus-within:border-white/35 focus-within:bg-white/[0.07] sm:flex">
                <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  aria-label="Search products"
                  className="w-32 bg-transparent text-[12.5px] text-white placeholder:text-zinc-400 outline-none md:w-44 lg:w-52"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="text-zinc-400 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => showToast(`${wishlist.length} item${wishlist.length === 1 ? "" : "s"} saved`)}
                aria-label="Wishlist"
                className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/18 bg-white/[0.04] text-zinc-300 transition hover:border-white/35 hover:text-white"
              >
                <Heart className={`h-3.5 w-3.5 ${wishlist.length > 0 ? "fill-white text-white" : ""}`} />
                {wishlist.length > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] font-bold text-zinc-950">
                    {wishlist.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label="Open cart"
                className="relative flex h-8 w-8 items-center justify-center rounded-full border border-white/18 bg-white/[0.04] text-zinc-300 transition hover:border-white/35 hover:text-white"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                {cartCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white text-[10px] font-bold text-zinc-950">
                    {cartCount}
                  </span>
                )}
              </button>

              {authUser ? (
                <Link
                  href="/profile"
                  aria-label="Profile"
                  title={authUser.name}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-white/[0.08] text-white transition hover:border-white/45 hover:bg-white/[0.15]"
                >
                  <User className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <Link
                  href="/signup?mode=signin"
                  className="ml-1 rounded-full border border-white/25 bg-white/[0.07] px-4 py-1.5 text-[12.5px] font-medium text-white transition hover:bg-white/[0.14]"
                >
                  Sign in
                </Link>
              )}
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="mt-10 grid items-center gap-10 lg:mt-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
          <div>
            <span className="inline-flex items-center rounded-full border border-white/20 bg-white/[0.04] px-3.5 py-1 text-[11.5px] font-medium text-zinc-300">
              New season, new tech
            </span>

            <h1 className="mt-5 text-[42px] font-semibold leading-[1.08] tracking-[-0.03em] text-white sm:text-[52px]">
              Tech that feels
              <br />
              effortless.
            </h1>

            <p className="mt-4 max-w-[390px] text-[14.5px] leading-relaxed text-zinc-400">
              Headphones, watches and everyday carry, picked for how you actually use them.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <a
                href="#featured-picks"
                className="rounded-full bg-gradient-to-b from-white via-zinc-100 to-zinc-300 px-6 py-2.5 text-[13.5px] font-semibold text-zinc-950 shadow-[0_0_28px_rgba(255,255,255,0.28),inset_0_1px_0_rgba(255,255,255,0.9)] transition hover:brightness-105"
              >
                Shop now
              </a>
              <a
                href="#shop-by-category"
                className="rounded-full border border-white/22 bg-white/[0.05] px-6 py-2.5 text-[13.5px] font-medium text-white transition hover:bg-white/[0.1]"
              >
                Explore collections
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <span className="rounded-full border border-white/18 bg-white/[0.04] px-3.5 py-1 text-[11.5px] text-zinc-300">
                Live order tracking
              </span>
              <span className="rounded-full border border-white/18 bg-white/[0.04] px-3.5 py-1 text-[11.5px] text-zinc-300">
                7-day easy returns
              </span>
            </div>
          </div>

          {/* Right Hero Showcase Glass Card */}
          <div className="relative aspect-[4/3.35] w-full overflow-hidden rounded-[28px] border border-white/22 bg-gradient-to-br from-white/[0.09] via-white/[0.04] to-white/[0.02] shadow-[0_0_65px_rgba(255,255,255,0.06),0_26px_60px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.2)] backdrop-blur-2xl">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_55%_42%,rgba(255,255,255,0.09),transparent_65%)]" />

            {/* Top-left floating glass sphere */}
            <div className="absolute left-[11%] top-[10%] w-9 sm:w-11">
              <OrbGraphic className="h-auto w-full" />
            </div>

            {/* Top-right floating headphones */}
            <div className="absolute right-[10%] top-[6%] w-[44%] max-w-[235px]">
              <HeadphonesGraphic className="h-auto w-full" />
            </div>

            {/* Bottom-left floating carry bag */}
            <div className="absolute bottom-[10%] left-[8%] w-[36%] max-w-[190px]">
              <CarryBagGraphic className="h-auto w-full" />
            </div>

            {/* Bottom-right floating smartwatch */}
            <div className="absolute bottom-[4%] right-[12%] w-[33%] max-w-[175px]">
              <WatchGraphic className="h-auto w-full" />
            </div>

            {/* Small lower orb accent */}
            <div className="absolute bottom-[4%] right-[16%] w-12 opacity-90 sm:w-14">
              <OrbGraphic className="h-auto w-full" />
            </div>
          </div>
        </section>

        {/* Shop by category */}
        <section id="shop-by-category" className="mt-16 sm:mt-20">
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] font-semibold tracking-tight text-white sm:text-[22px]">
              Shop by category
            </h2>
            <button
              type="button"
              onClick={() => setSelectedCategory("all")}
              className="text-[12.5px] text-zinc-400 transition hover:text-white"
            >
              {selectedCategory === "all" ? "View all" : "Reset filter"}
            </button>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    setSelectedCategory((prev) => (prev === cat.id ? "all" : cat.id))
                  }
                  className={`group flex flex-col items-center rounded-[20px] border p-5 text-center transition ${
                    active
                      ? "border-white/45 bg-white/[0.11] shadow-[0_0_32px_rgba(255,255,255,0.08)]"
                      : "border-white/18 bg-gradient-to-b from-white/[0.07] to-white/[0.02] hover:border-white/35 hover:bg-white/[0.09]"
                  }`}
                >
                  <div className="flex h-24 w-full items-center justify-center">
                    <ProductArt
                      category={cat.id}
                      className="h-20 w-auto transition duration-300 group-hover:scale-105"
                    />
                  </div>
                  <span className="mt-3 text-[14.5px] font-semibold text-white">{cat.name}</span>
                  <span className="mt-0.5 text-[11.5px] text-zinc-400">Explore</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Featured picks */}
        <section id="featured-picks" className="mt-16 pb-16 sm:mt-20">
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] font-semibold tracking-tight text-white sm:text-[22px]">
              Featured picks
            </h2>
            {selectedCategory !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className="text-xs text-zinc-400 underline underline-offset-4 hover:text-white"
              >
                Show all picks
              </button>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div className="mt-5 rounded-[24px] border border-dashed border-white/18 bg-white/[0.02] p-10 text-center">
              <p className="text-sm text-zinc-300">
                No products match &ldquo;{searchQuery.trim()}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
                className="mt-4 rounded-full border border-white/22 bg-white/[0.06] px-4 py-1.5 text-xs font-medium text-white hover:bg-white/[0.12]"
              >
                Reset search
              </button>
            </div>
          ) : (
            <div className="mt-5 grid gap-5 md:grid-cols-3">
              {filteredProducts.map((product) => {
                const isSaved = wishlist.includes(product.id);
                return (
                  <div
                    key={product.id}
                    className="group flex flex-col rounded-[24px] border border-white/20 bg-gradient-to-b from-white/[0.065] via-white/[0.03] to-white/[0.015] p-5 shadow-[0_18px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] transition hover:border-white/35"
                  >
                    <div className="relative flex aspect-[4/3.1] items-center justify-center overflow-hidden rounded-[16px] border border-white/10 bg-white/[0.03]">
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label={`Save ${product.name}`}
                        className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/30 p-2 text-zinc-300 opacity-80 transition hover:text-white group-hover:opacity-100"
                      >
                        <Heart className={`h-3.5 w-3.5 ${isSaved ? "fill-white text-white" : ""}`} />
                      </button>
                      <ProductArt
                        category={product.category}
                        className="h-[72%] w-auto transition duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div className="mt-5">
                      <h3 className="text-[15.5px] font-semibold text-white">{product.name}</h3>
                      <p className="mt-1 text-[12.5px] text-zinc-400">{product.subtitle}</p>
                    </div>

                    <div className="mt-5 flex items-center justify-between pt-1">
                      <span className="text-[15px] font-semibold text-white">
                        {formatInr(product.priceInr)}
                      </span>
                      <button
                        type="button"
                        onClick={() => addToCart(product)}
                        className="rounded-full border border-white/22 bg-white/[0.06] px-4 py-1.5 text-[12px] font-medium text-white transition hover:border-white hover:bg-white hover:text-zinc-950"
                      >
                        Add to cart
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Slide-over Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-sm">
          <div className="flex h-full w-full max-w-md flex-col border-l border-white/15 bg-[#121318] p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-lg font-semibold text-white">Your Bag ({cartCount})</h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center text-center">
                <ShoppingBag className="h-10 w-10 text-zinc-600" />
                <p className="mt-3 text-sm text-zinc-400">Your bag is currently empty.</p>
              </div>
            ) : (
              <>
                <div className="flex-1 space-y-4 overflow-y-auto py-5">
                  {cartItems.map(({ product, qty }) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.04] p-3.5"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/[0.04]">
                          <ProductArt category={product.category} className="h-11 w-auto" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{product.name}</p>
                          <p className="text-xs text-zinc-400">{formatInr(product.priceInr)}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center rounded-full border border-white/15 bg-white/[0.04]">
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, -1)}
                            className="p-1.5 text-zinc-300 hover:text-white"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-medium">{qty}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(product.id, 1)}
                            className="p-1.5 text-zinc-300 hover:text-white"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, -qty)}
                          className="p-1.5 text-zinc-500 hover:text-red-400"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t border-white/10 pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-400">Subtotal</span>
                    <span className="text-base font-semibold text-white">{formatInr(cartSubtotal)}</span>
                  </div>
                  <Link
                    href="/signup"
                    onClick={() => setCartOpen(false)}
                    className="mt-4 flex w-full items-center justify-center rounded-full bg-gradient-to-b from-white via-zinc-100 to-zinc-300 py-3 text-sm font-semibold text-zinc-950 shadow-[0_0_24px_rgba(255,255,255,0.22)]"
                  >
                    Continue to checkout
                  </Link>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-full border border-white/20 bg-[#18191e]/95 px-4 py-2.5 text-xs font-medium text-white shadow-xl backdrop-blur-md">
          {toast}
        </div>
      )}
    </div>
  );
}

