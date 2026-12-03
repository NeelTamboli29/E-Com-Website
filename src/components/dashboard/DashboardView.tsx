"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ComponentType, type SVGProps } from "react";
import {
  clearSessionUser,
  DEFAULT_USER,
  readAuthToken,
  readSessionUser,
  saveSessionUser,
  useToast,
  type SessionUser,
} from "@/components/authShared";
import { AddNewProductView } from "@/components/dashboard/AddNewProductView";
import { CategoriesView } from "@/components/dashboard/CategoriesView";
import {
  CategoryGridIcon,
  ChartBarIcon,
  LogOutIcon,
  MenuIcon,
  PencilIcon,
  PlusSquareIcon,
  SarahAvatar,
  SearchIcon,
} from "@/components/dashboard/DashboardIcons";
import { ProfileEditModal } from "@/components/dashboard/ProfileEditModal";
import { SalesTrendsChart } from "@/components/dashboard/SalesTrendsChart";
import {
  INITIAL_CATEGORIES,
  INITIAL_PRODUCTS,
  KPI_CARDS,
  NAV_SECTIONS,
  REALTIME_ALERTS,
  type CategoryItem,
  type NavId,
  type ProductItem,
} from "@/components/dashboard/dashboardData";
import {
  ApiError,
  apiCreateCategory,
  apiCreateProduct,
  apiGetCategories,
  apiGetMe,
  apiGetProducts,
  apiUpdateCategoryStatus,
  apiUpdateProfile,
} from "@/lib/api";

const NAV_ICONS: Record<NavId, ComponentType<SVGProps<SVGSVGElement>>> = {
  dashboard: ChartBarIcon,
  "add-product": PlusSquareIcon,
  categories: CategoryGridIcon,
};

const ALERT_DOT_CLASSES = {
  amber: "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.6)]",
  cyan: "bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.6)]",
  indigo: "bg-indigo-400 shadow-[0_0_8px_rgba(129,140,248,0.6)]",
} as const;

export function DashboardView() {
  const [user, setUser] = useState<SessionUser>(DEFAULT_USER);
  const [activeNav, setActiveNav] = useState<NavId>("dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [categories, setCategories] = useState<CategoryItem[]>(INITIAL_CATEGORIES);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { toast, showToast } = useToast();

  useEffect(() => {
    const storedUser = readSessionUser();
    if (storedUser) {
      setUser(storedUser);
    }

    let cancelled = false;
    async function loadDashboardData() {
      if (readAuthToken()) {
        try {
          const { user: freshUser } = await apiGetMe();
          if (!cancelled) {
            setUser(freshUser);
            saveSessionUser(freshUser);
          }
        } catch {
          // Keep cached session user if token check fails.
        }
      }

      try {
        const [{ categories: dbCategories }, { products: dbProducts }] =
          await Promise.all([apiGetCategories(), apiGetProducts()]);
        if (!cancelled) {
          setCategories(dbCategories);
          setProducts(dbProducts);
        }
      } catch {
        // Keep initial preview data if backend is offline.
      }
    }

    void loadDashboardData();
    return () => {
      cancelled = true;
    };
  }, []);

  const firstName = user.name.trim().split(/\s+/)[0] || DEFAULT_USER.name;

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === "Escape") {
        setMobileMenuOpen(false);
        setProfileModalOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  function handleNavClick(id: NavId) {
    setActiveNav(id);
    setMobileMenuOpen(false);
  }

  function handleProfileOpen() {
    setMobileMenuOpen(false);
    setProfileModalOpen(true);
  }

  async function handleProfileSave(updatedUser: SessionUser): Promise<boolean> {
    try {
      const { user: savedUser } = await apiUpdateProfile(updatedUser);
      setUser(savedUser);
      saveSessionUser(savedUser);
      setProfileModalOpen(false);
      showToast("Profile updated.");
      return true;
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Unable to update profile.";
      showToast(message);
      return false;
    }
  }

  async function handleAddProduct(
    newProduct: Omit<ProductItem, "id">
  ): Promise<boolean> {
    try {
      const { product } = await apiCreateProduct(newProduct);
      setProducts((prev) => [product, ...prev]);
      showToast(`${product.name} added to catalog.`);
      return true;
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Unable to add product.";
      showToast(message);
      return false;
    }
  }

  async function handleAddCategory(
    newCategory: Omit<CategoryItem, "id">
  ): Promise<boolean> {
    try {
      const { category } = await apiCreateCategory(newCategory);
      setCategories((prev) => [category, ...prev]);
      showToast(`${category.name} category created.`);
      return true;
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Unable to create category.";
      showToast(message);
      return false;
    }
  }

  async function handleToggleCategoryStatus(id: string): Promise<void> {
    const target = categories.find((cat) => cat.id === id);
    if (!target) return;
    const nextStatus = target.status === "Active" ? "Hidden" : "Active";

    try {
      const { category } = await apiUpdateCategoryStatus(id, nextStatus);
      setCategories((prev) =>
        prev.map((cat) => (cat.id === id ? category : cat))
      );
      showToast(`${category.name} set to ${category.status}.`);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Unable to update category.";
      showToast(message);
    }
  }

  const activeCategoryNames = categories
    .filter((c) => c.status === "Active")
    .map((c) => c.name);
  const productCategoryOptions =
    activeCategoryNames.length > 0
      ? activeCategoryNames
      : categories.map((c) => c.name);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredAlerts = normalizedQuery
    ? REALTIME_ALERTS.filter(
      (a) =>
        a.title.toLowerCase().includes(normalizedQuery) ||
        a.detail.toLowerCase().includes(normalizedQuery)
    )
    : REALTIME_ALERTS;

  return (
    <div className="relative flex min-h-dvh w-full flex-col overflow-x-hidden bg-[#080d1a] text-slate-50">
      {/* Subtle atmospheric background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-40 right-[-100px] h-[520px] w-[520px] rounded-full opacity-45 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(14, 165, 233, 0.2) 0%, transparent 70%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-44 left-[-120px] h-[520px] w-[520px] rounded-full opacity-45 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(139, 92, 246, 0.22) 0%, transparent 70%)",
        }}
      />

      {/* Sticky Top Navigation Bar */}
      <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/6 bg-[#0a0f1f]/85 px-3.5 backdrop-blur-xl sm:h-[70px] sm:gap-4 sm:px-5 lg:px-6">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/4 text-slate-300 hover:bg-white/8 lg:hidden"
          >
            <MenuIcon className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={handleProfileOpen}
            aria-label="Edit profile"
            title="Edit profile"
            className="group flex min-w-0 cursor-pointer items-center gap-2.5 rounded-xl px-1.5 py-1 text-left transition hover:bg-white/5 sm:gap-3"
          >
            <div className="h-9 w-9 shrink-0 overflow-hidden rounded-full ring-2 ring-cyan-400/50 shadow-[0_0_16px_rgba(34,211,238,0.25)] transition group-hover:ring-cyan-300 sm:h-10 sm:w-10">
              <SarahAvatar />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate text-sm font-semibold tracking-tight text-slate-50 sm:text-[15px]">
                  {firstName}
                </span>
                <span className="hidden rounded-full border border-amber-400/30 bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium whitespace-nowrap text-amber-300 sm:inline-flex">
                  {user.role}
                </span>
                <PencilIcon className="hidden h-3.5 w-3.5 shrink-0 text-slate-500 transition group-hover:text-cyan-300 sm:inline-block" />
              </div>
              <p className="hidden truncate text-[11.5px] text-slate-400 sm:block">
                {user.email} • Store Control Panel
              </p>
            </div>
          </button>
        </div>

        {/* Desktop Command Search */}
        <div className="hidden max-w-[420px] flex-1 md:block">
          <div className="flex h-10 items-center gap-2.5 rounded-full border border-white/8 bg-[#111729]/85 px-4 transition focus-within:border-cyan-400/45 focus-within:shadow-[0_0_0_3px_rgba(34,211,238,0.1)]">
            <SearchIcon className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search SKUs, orders, customers, transactions..."
              aria-label="Search SKUs, orders, customers, transactions"
              className="w-full min-w-0 bg-transparent text-[13px] text-slate-100 placeholder:text-slate-400 outline-none"
            />
            {searchQuery ? (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="shrink-0 cursor-pointer rounded px-1 text-xs text-slate-400 hover:text-slate-200"
              >
                ×
              </button>
            ) : (
              <kbd className="shrink-0 rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 font-sans text-[11px] text-slate-400">
                ⌘K
              </kbd>
            )}
          </div>
        </div>

        {/* Top-Right Actions */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={() => handleNavClick("add-product")}
            className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[10px] bg-linear-to-r from-[#32e4fc] via-[#52b7f9] to-[#838cf8] px-3 text-xs font-semibold whitespace-nowrap text-[#091120] shadow-[0_0_20px_rgba(56,189,248,0.28)] transition hover:-translate-y-px hover:brightness-105 sm:px-3.5 sm:text-[13px]"
          >
            <span className="sm:hidden">+ Add</span>
            <span className="hidden sm:inline">+ Add Product</span>
          </button>
        </div>
      </header>

      <div className="relative z-10 flex flex-1">
        {/* Mobile sidebar backdrop */}
        {mobileMenuOpen && (
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 top-16 z-30 bg-black/60 backdrop-blur-xs sm:top-[70px] lg:hidden"
          />
        )}

        {/* Left Sidebar */}
        <aside
          className={`fixed top-16 bottom-0 left-0 z-40 flex w-[250px] shrink-0 flex-col justify-between border-r border-white/6 bg-[#0a0f1f]/96 px-3 py-5 backdrop-blur-xl transition-transform duration-200 sm:top-[70px] lg:static lg:w-[238px] lg:translate-x-0 lg:bg-[#0a0f1f]/70 ${mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
            }`}
        >
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto pr-1">
            {/* Mobile profile summary inside drawer */}
            <button
              type="button"
              onClick={handleProfileOpen}
              aria-label="Edit profile"
              className="mb-5 w-full cursor-pointer rounded-[10px] border border-white/8 bg-white/4 px-3 py-2.5 text-left transition hover:bg-white/8 sm:hidden"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-semibold text-slate-100">
                  {user.name}
                </span>
                <span className="shrink-0 rounded-full border border-amber-400/30 bg-amber-500/15 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                  {user.role}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] text-slate-400">
                {user.email}
              </p>
            </button>

            <nav aria-label="Store administration" className="space-y-6">
              {NAV_SECTIONS.map((section) => (
                <div key={section.title}>
                  <p className="mb-2 px-3 text-[10.5px] font-semibold tracking-wider text-slate-500 uppercase">
                    {section.title}
                  </p>
                  <ul className="space-y-1">
                    {section.items.map((item) => {
                      const Icon = NAV_ICONS[item.id];
                      const isActive = activeNav === item.id;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => handleNavClick(item.id)}
                            className={`flex w-full cursor-pointer items-center justify-between rounded-[10px] px-3 py-2 text-left text-[13px] font-medium transition ${isActive
                                ? "border border-cyan-400/35 bg-linear-to-r from-cyan-500/18 to-blue-500/10 text-sky-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                                : "border border-transparent text-slate-400 hover:bg-white/4 hover:text-slate-200"
                              }`}
                          >
                            <span className="flex items-center gap-2.5 truncate">
                              <Icon
                                className={`h-4 w-4 shrink-0 ${isActive ? "text-cyan-300" : "text-slate-400"
                                  }`}
                              />
                              <span className="truncate">{item.label}</span>
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          </div>

          <div className="mt-4 border-t border-white/6 pt-4">
            <Link
              href="/"
              onClick={clearSessionUser}
              className="flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[13px] font-medium text-rose-400 transition hover:bg-rose-500/10 hover:text-rose-300"
            >
              <LogOutIcon className="h-4 w-4" />
              <span>Sign Out</span>
            </Link>
          </div>
        </aside>

        {/* Main Dashboard Content */}
        <main className="min-w-0 flex-1 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6 lg:px-7 lg:py-7">
          <div className="mx-auto max-w-[1240px]">
            {/* Mobile & Small Tablet Search */}
            <div className="mb-5 md:hidden">
              <div className="flex h-10 items-center gap-2.5 rounded-full border border-white/8 bg-[#111729]/85 px-3.5 transition focus-within:border-cyan-400/45 focus-within:shadow-[0_0_0_3px_rgba(34,211,238,0.1)]">
                <SearchIcon className="h-4 w-4 shrink-0 text-slate-400" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search SKUs, orders, customers..."
                  aria-label="Search SKUs, orders, customers, transactions"
                  className="w-full min-w-0 bg-transparent text-[13px] text-slate-100 placeholder:text-slate-400 outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    aria-label="Clear search"
                    className="shrink-0 cursor-pointer rounded px-1 text-sm text-slate-400 hover:text-slate-200"
                  >
                    ×
                  </button>
                )}
              </div>
            </div>

            {activeNav === "add-product" ? (
              <AddNewProductView
                products={products}
                categories={productCategoryOptions}
                searchQuery={searchQuery}
                onAddProduct={handleAddProduct}
                onBackToDashboard={() => handleNavClick("dashboard")}
              />
            ) : activeNav === "categories" ? (
              <CategoriesView
                categories={categories}
                products={products}
                searchQuery={searchQuery}
                onAddCategory={handleAddCategory}
                onToggleCategoryStatus={handleToggleCategoryStatus}
                onBackToDashboard={() => handleNavClick("dashboard")}
              />
            ) : (
              <>
                {/* Page Header */}
                <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
                  <div className="min-w-0">
                    <h1 className="text-xl font-bold tracking-tight text-slate-50 sm:text-[22px]">
                      Dashboard &amp; Analytics
                    </h1>
                    <p className="mt-1 text-xs text-slate-400 sm:text-[13px]">
                      Real-time store KPIs, sales velocity, conversion funnel, and operational
                      alerts
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => showToast("Storefront sync is active.")}
                    className="cursor-pointer rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-cyan-300 transition hover:bg-cyan-500/18 sm:px-3.5"
                  >
                    Live Storefront Sync
                  </button>
                </div>

                {/* KPI Cards */}
                <div className="mt-5 grid grid-cols-1 gap-3.5 sm:mt-6 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
                  {KPI_CARDS.map((card) => (
                    <article
                      key={card.label}
                      className="min-w-0 rounded-[14px] border border-white/8 bg-[#101628]/78 p-4 shadow-[0_8px_30px_rgba(0,0,0,0.28)] backdrop-blur-md transition hover:border-white/14 sm:p-5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-[12.5px] font-medium text-slate-400">
                          {card.label}
                        </span>
                        <span
                          className={`shrink-0 text-xs font-semibold ${card.trendType === "live"
                              ? "text-cyan-400"
                              : "text-emerald-400"
                            }`}
                        >
                          {card.trend}
                        </span>
                      </div>
                      <p className="mt-2 text-2xl leading-tight font-bold tracking-tight text-white sm:mt-2.5 sm:text-[26px]">
                        {card.value}
                      </p>
                      <p className="mt-1.5 text-[11.5px] text-slate-400 sm:mt-2">
                        {card.subtext}
                      </p>
                    </article>
                  ))}
                </div>

                {/* Lower Analytics & Alerts Row */}
                <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
                  <SalesTrendsChart />

                  <section className="flex min-w-0 flex-col rounded-[14px] border border-white/8 bg-[#101628]/78 p-4 shadow-[0_8px_30px_rgba(0,0,0,0.28)] backdrop-blur-md sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-[15px] font-semibold text-slate-100">
                        Real-Time Alerts
                      </h2>
                      <span className="shrink-0 rounded-full border border-amber-400/30 bg-amber-500/12 px-2.5 py-0.5 text-[11px] font-medium text-amber-300">
                        Action Needed
                      </span>
                    </div>

                    {filteredAlerts.length > 0 ? (
                      <ul className="mt-4 space-y-2.5 sm:mt-5">
                        {filteredAlerts.map((alert) => (
                          <li
                            key={alert.id}
                            className="rounded-[10px] border border-white/6 bg-[#0b1020]/65 px-3.5 py-3 transition hover:border-white/12"
                          >
                            <div className="flex items-center gap-2">
                              <span
                                aria-hidden="true"
                                className={`h-2 w-2 shrink-0 rounded-full ${ALERT_DOT_CLASSES[alert.tone]}`}
                              />
                              <p className="text-[12.5px] font-medium text-slate-100">
                                {alert.title}
                              </p>
                            </div>
                            <p className="mt-1 pl-4 text-[11.5px] text-slate-400">
                              {alert.detail}
                            </p>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-5 rounded-[10px] border border-white/6 bg-[#0b1020]/50 px-3.5 py-6 text-center text-xs text-slate-400">
                        No alerts match &ldquo;{searchQuery}&rdquo;.
                      </p>
                    )}

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/6 pt-4 text-xs xl:mt-auto">
                      <span className="truncate text-slate-400">
                        Auto-monitoring SKUs &amp; Orders
                      </span>
                      <button
                        type="button"
                        onClick={() => showToast("Alert rules panel (frontend preview).")}
                        className="shrink-0 cursor-pointer font-medium text-cyan-400 transition hover:text-cyan-300"
                      >
                        Manage →
                      </button>
                    </div>
                  </section>
                </div>
              </>
            )}
          </div>
        </main>
      </div>

      <ProfileEditModal
        open={profileModalOpen}
        user={user}
        onClose={() => setProfileModalOpen(false)}
        onSave={handleProfileSave}
      />

      {/* Bottom status / toast feedback */}
      <div
        role="status"
        aria-live="polite"
        className={`fixed bottom-4 z-30 max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full border border-white/10 bg-[#101628]/94 px-3.5 py-2 text-xs font-medium text-slate-200 shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md sm:bottom-5 sm:left-auto sm:translate-x-0 ${process.env.NODE_ENV === "development"
            ? "sm:right-[72px]"
            : "sm:right-5"
          } ${toast
            ? "left-1/2 flex -translate-x-1/2"
            : "hidden sm:flex"
          }`}
      >
        <span className="h-2 w-2 shrink-0 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.8)]" />
        <span className="truncate">{toast ?? `Welcome back, ${firstName}`}</span>
      </div>
    </div>
  );
}
