"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Minus, Plus, Search, ShoppingBag, Trash2, User, X } from "lucide-react";
import {
  ApiError,
  BackendCartItem,
  BackendProduct,
  PricingSummary,
  apiAddCartItem,
  apiGetCart,
  apiListProducts,
  apiRemoveCartItem,
  apiUpdateCartItem,
} from "@/lib/api";
import {
  getServerAuthSnapshot,
  getStoredAuthUser,
  subscribeAuthUser,
} from "@/lib/auth-state";
import {
  clearGuestCart,
  getGuestCart,
  getServerAddressesSnapshot,
  getServerWishlistSnapshot,
  getStoredAddresses,
  getStoredWishlist,
  setGuestCart,
  setStoredWishlist,
  subscribePrefs,
} from "@/lib/store-prefs";
import { HeadphonesGraphic } from "@/components/HeadphonesGraphic";
import { WatchGraphic } from "@/components/WatchGraphic";
import { CarryBagGraphic } from "@/components/CarryBagGraphic";
import { OrbGraphic } from "@/components/OrbGraphic";
import { CheckoutModal } from "@/components/CheckoutModal";

type CategoryId = "all" | "audio" | "wearables" | "bags" | "accessories";

const CATEGORIES: {
  id: Exclude<CategoryId, "all">;
  name: string;
}[] = [
  { id: "audio", name: "Audio" },
  { id: "wearables", name: "Wearables" },
  { id: "bags", name: "Bags and carry" },
  { id: "accessories", name: "Accessories & Tech" },
];

function formatInr(amount: number) {
  return `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function computeLocalPricing(items: BackendCartItem[]): PricingSummary {
  const subtotal = Number(
    items.reduce((sum, item) => sum + item.unit_price * item.quantity, 0).toFixed(2)
  );
  const taxable_amount = subtotal;
  const gst_amount = Number(
    items.reduce((sum, item) => sum + item.unit_price * item.quantity * item.gst_rate, 0).toFixed(2)
  );
  const shipping_fee = taxable_amount > 0 && taxable_amount < 1000 ? 50.0 : 0.0;
  const grand_total = Number((taxable_amount + gst_amount + shipping_fee).toFixed(2));
  return {
    subtotal,
    discount_amount: 0,
    taxable_amount,
    gst_amount,
    shipping_fee,
    grand_total,
  };
}

function ProductArt({ category, className }: { category: string; className?: string }) {
  const normalized = category.toLowerCase();
  if (normalized === "audio") return <HeadphonesGraphic className={className} />;
  if (normalized === "wearables") return <WatchGraphic className={className} />;
  if (normalized === "bags") return <CarryBagGraphic className={className} />;
  return <OrbGraphic className={className} />;
}

export function HomeStorefront({
  initialOpenCheckout = false,
}: {
  initialOpenCheckout?: boolean;
}) {
  const router = useRouter();
  const [products, setProducts] = useState<BackendProduct[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [serverCartItems, setServerCartItems] = useState<BackendCartItem[]>([]);
  const [serverPricing, setServerPricing] = useState<PricingSummary | null>(null);
  const [guestCartMap, setGuestCartMap] = useState<Record<string, number>>(() => getGuestCart());
  const [cartBusySku, setCartBusySku] = useState<string | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const autoCheckoutTriggered = useRef(false);

  const authUser = useSyncExternalStore(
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

  const defaultShippingAddress = useMemo(() => {
    const def = addresses.find((a) => a.isDefault) ?? addresses[0];
    return def ? `${def.line1}, ${def.cityLine}` : "Atladara, Vadodara, Gujarat";
  }, [addresses]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2600);
  }, []);

  const loadProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError(null);
    try {
      const res = await apiListProducts();
      setProducts(res.results);
    } catch (err) {
      setProductsError(
        err instanceof ApiError ? err.message : "Could not load products from store-backend."
      );
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    apiListProducts()
      .then((res) => {
        if (!active) return;
        setProducts(res.results);
        setProductsError(null);
      })
      .catch((err) => {
        if (!active) return;
        setProductsError(
          err instanceof ApiError ? err.message : "Could not load products from store-backend."
        );
      })
      .finally(() => {
        if (active) setProductsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const accessToken = authUser?.accessToken;

  useEffect(() => {
    if (!accessToken) {
      Promise.resolve().then(() => {
        setServerCartItems([]);
        setServerPricing(null);
      });
      return;
    }

    let active = true;

    async function syncAndLoadCart() {
      const pendingGuest = getGuestCart();
      const entries = Object.entries(pendingGuest);
      if (entries.length > 0) {
        clearGuestCart();
        if (active) setGuestCartMap({});
        for (const [sku, quantity] of entries) {
          try {
            await apiAddCartItem({ sku, quantity });
          } catch {
            // ignore out-of-stock or unknown SKU during guest merge
          }
        }
      }

      try {
        const cart = await apiGetCart();
        if (!active) return;
        setServerCartItems(cart.items);
        setServerPricing(cart.pricing_summary);
        if (initialOpenCheckout && !autoCheckoutTriggered.current && cart.items.length > 0) {
          autoCheckoutTriggered.current = true;
          setCheckoutOpen(true);
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status !== 401) {
          showToast(err.message);
        }
      }
    }

    void syncAndLoadCart();

    return () => {
      active = false;
    };
  }, [accessToken, initialOpenCheckout, showToast]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const cat = p.category.toLowerCase();
      if (selectedCategory === "accessories") {
        if (cat !== "accessories" && cat !== "electronics") return false;
      } else if (selectedCategory !== "all" && cat !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          (p.subtitle ?? "").toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, selectedCategory, searchQuery]);

  const cartItems: BackendCartItem[] = useMemo(() => {
    if (accessToken) return serverCartItems;
    return Object.entries(guestCartMap)
      .filter(([, qty]) => qty > 0)
      .map(([sku, quantity]) => {
        const product = products.find((p) => p.sku === sku);
        if (!product) return null;
        return {
          sku: product.sku,
          title: product.title,
          unit_price: product.unit_price,
          gst_rate: product.gst_rate,
          quantity,
        };
      })
      .filter((item): item is BackendCartItem => item !== null);
  }, [accessToken, serverCartItems, guestCartMap, products]);

  const cartPricing = useMemo(() => {
    if (accessToken && serverPricing) return serverPricing;
    return computeLocalPricing(cartItems);
  }, [accessToken, serverPricing, cartItems]);

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const addToCart = async (product: BackendProduct) => {
    if (product.stock <= 0) {
      showToast(`${product.title} is out of stock`);
      return;
    }

    if (!accessToken) {
      const nextQty = (guestCartMap[product.sku] ?? 0) + 1;
      if (nextQty > product.stock) {
        showToast(`Only ${product.stock} units available`);
        return;
      }
      const nextMap = { ...guestCartMap, [product.sku]: nextQty };
      setGuestCartMap(nextMap);
      setGuestCart(nextMap);
      showToast(`Added ${product.title} to cart`);
      return;
    }

    setCartBusySku(product.sku);
    try {
      const cart = await apiAddCartItem({ sku: product.sku, quantity: 1 });
      setServerCartItems(cart.items);
      setServerPricing(cart.pricing_summary);
      showToast(`Added ${product.title} to cart`);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Could not add item to cart");
    } finally {
      setCartBusySku(null);
    }
  };

  const updateCartQty = async (sku: string, delta: number) => {
    const existing = cartItems.find((i) => i.sku === sku);
    if (!existing) return;
    const nextQty = existing.quantity + delta;

    if (!accessToken) {
      const copy = { ...guestCartMap };
      if (nextQty <= 0) {
        delete copy[sku];
      } else {
        const prod = products.find((p) => p.sku === sku);
        if (prod && nextQty > prod.stock) {
          showToast(`Only ${prod.stock} units available`);
          return;
        }
        copy[sku] = nextQty;
      }
      setGuestCartMap(copy);
      setGuestCart(copy);
      return;
    }

    setCartBusySku(sku);
    try {
      const cart =
        nextQty <= 0 ? await apiRemoveCartItem(sku) : await apiUpdateCartItem(sku, nextQty);
      setServerCartItems(cart.items);
      setServerPricing(cart.pricing_summary);
    } catch (err) {
      showToast(err instanceof ApiError ? err.message : "Could not update cart");
    } finally {
      setCartBusySku(null);
    }
  };

  const toggleWishlist = (sku: string) => {
    const next = wishlist.includes(sku)
      ? wishlist.filter((item) => item !== sku)
      : [...wishlist, sku];
    setStoredWishlist(next);
  };

  const handleContinueToCheckout = () => {
    setCartOpen(false);
    if (!accessToken) {
      router.push("/signup?mode=signin&redirect=checkout");
      return;
    }
    setCheckoutOpen(true);
  };

  const handleOrderSuccess = (orderId: string) => {
    setServerCartItems([]);
    setServerPricing(computeLocalPricing([]));
    void loadProducts();
    showToast(`Order ${orderId} confirmed!`);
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

            <div className="absolute left-[11%] top-[10%] w-9 sm:w-11">
              <OrbGraphic className="h-auto w-full" />
            </div>

            <div className="absolute right-[10%] top-[6%] w-[44%] max-w-[235px]">
              <HeadphonesGraphic className="h-auto w-full" />
            </div>

            <div className="absolute bottom-[10%] left-[8%] w-[36%] max-w-[190px]">
              <CarryBagGraphic className="h-auto w-full" />
            </div>

            <div className="absolute bottom-[4%] right-[12%] w-[33%] max-w-[175px]">
              <WatchGraphic className="h-auto w-full" />
            </div>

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

          {productsLoading ? (
            <div className="mt-5 grid gap-5 md:grid-cols-3">
              {[1, 2, 3].map((idx) => (
                <div
                  key={idx}
                  className="h-80 animate-pulse rounded-[24px] border border-white/12 bg-white/[0.03]"
                />
              ))}
            </div>
          ) : productsError ? (
            <div className="mt-5 rounded-[24px] border border-red-400/25 bg-red-500/10 p-8 text-center">
              <p className="text-sm text-red-200">{productsError}</p>
              <button
                type="button"
                onClick={() => void loadProducts()}
                className="mt-4 rounded-full border border-white/25 bg-white/[0.08] px-5 py-1.5 text-xs font-medium text-white hover:bg-white/[0.14]"
              >
                Retry connection
              </button>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="mt-5 rounded-[24px] border border-dashed border-white/18 bg-white/[0.02] p-10 text-center">
              <p className="text-sm text-zinc-300">
                No products match {searchQuery.trim() ? `"${searchQuery.trim()}"` : "this filter"}.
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
                const isSaved = wishlist.includes(product.sku);
                const outOfStock = product.stock <= 0;
                const isBusy = cartBusySku === product.sku;

                return (
                  <div
                    key={product.product_id}
                    className="group flex flex-col rounded-[24px] border border-white/20 bg-gradient-to-b from-white/[0.065] via-white/[0.03] to-white/[0.015] p-5 shadow-[0_18px_40px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.12)] transition hover:border-white/35"
                  >
                    <div className="relative flex aspect-[4/3.1] items-center justify-center overflow-hidden rounded-[16px] border border-white/10 bg-white/[0.03]">
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.sku)}
                        aria-label={`Save ${product.title}`}
                        className="absolute right-3 top-3 rounded-full border border-white/15 bg-black/30 p-2 text-zinc-300 opacity-80 transition hover:text-white group-hover:opacity-100"
                      >
                        <Heart className={`h-3.5 w-3.5 ${isSaved ? "fill-white text-white" : ""}`} />
                      </button>
                      {product.stock <= 5 && (
                        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/40 px-2.5 py-0.5 text-[10px] font-medium text-zinc-300">
                          {outOfStock ? "Out of stock" : `Only ${product.stock} left`}
                        </span>
                      )}
                      <ProductArt
                        category={product.category}
                        className="h-[72%] w-auto transition duration-500 group-hover:scale-105"
                      />
                    </div>

                    <div className="mt-5 flex-1">
                      <h3 className="text-[15.5px] font-semibold text-white">{product.title}</h3>
                      <p className="mt-1 text-[12.5px] text-zinc-400">
                        {product.subtitle || `SKU: ${product.sku}`}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between pt-1">
                      <span className="text-[15px] font-semibold text-white">
                        {formatInr(product.unit_price)}
                      </span>
                      <button
                        type="button"
                        disabled={outOfStock || isBusy}
                        onClick={() => void addToCart(product)}
                        className="rounded-full border border-white/22 bg-white/[0.06] px-4 py-1.5 text-[12px] font-medium text-white transition hover:border-white hover:bg-white hover:text-zinc-950 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        {outOfStock ? "Sold out" : isBusy ? "Adding..." : "Add to cart"}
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
                  {cartItems.map((item) => {
                    const product = products.find((p) => p.sku === item.sku);
                    const category = product?.category ?? "accessories";
                    const busy = cartBusySku === item.sku;

                    return (
                      <div
                        key={item.sku}
                        className="flex items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.04] p-3.5"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-white/[0.04]">
                            <ProductArt category={category} className="h-11 w-auto" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-white">{item.title}</p>
                            <p className="text-xs text-zinc-400">{formatInr(item.unit_price)}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <div className="flex items-center rounded-full border border-white/15 bg-white/[0.04]">
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void updateCartQty(item.sku, -1)}
                              className="p-1.5 text-zinc-300 hover:text-white disabled:opacity-40"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-6 text-center text-xs font-medium">{item.quantity}</span>
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void updateCartQty(item.sku, 1)}
                              className="p-1.5 text-zinc-300 hover:text-white disabled:opacity-40"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void updateCartQty(item.sku, -item.quantity)}
                            className="p-1.5 text-zinc-500 hover:text-red-400 disabled:opacity-40"
                            aria-label="Remove item"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2 border-t border-white/10 pt-4">
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Subtotal</span>
                    <span className="text-zinc-200">{formatInr(cartPricing.subtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Estimated GST (18%)</span>
                    <span className="text-zinc-200">{formatInr(cartPricing.gst_amount)}</span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>Shipping</span>
                    <span className="text-zinc-200">
                      {cartPricing.shipping_fee === 0 ? "Free" : formatInr(cartPricing.shipping_fee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/10 pt-2 text-sm">
                    <span className="text-zinc-300">Estimated Total</span>
                    <span className="text-base font-semibold text-white">
                      {formatInr(cartPricing.grand_total)}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleContinueToCheckout}
                    className="mt-3 flex w-full items-center justify-center rounded-full bg-gradient-to-b from-white via-zinc-100 to-zinc-300 py-3 text-sm font-semibold text-zinc-950 shadow-[0_0_24px_rgba(255,255,255,0.22)] transition hover:brightness-105"
                  >
                    {accessToken ? "Continue to checkout" : "Sign in to checkout"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Checkout Modal */}
      {checkoutOpen && (
        <CheckoutModal
          open={checkoutOpen}
          items={cartItems}
          initialPricing={cartPricing}
          defaultAddress={defaultShippingAddress}
          onClose={() => setCheckoutOpen(false)}
          onOrderSuccess={handleOrderSuccess}
        />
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
