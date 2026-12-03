"use client";

import { useState, type FormEvent } from "react";
import {
  AUTH_INPUT_BASE,
  AUTH_SUBMIT_BTN,
  getInputBorderClass,
} from "@/components/authShared";
import {
  CATEGORY_STATUSES,
  type CategoryItem,
  type CategoryStatus,
  type ProductItem,
} from "@/components/dashboard/dashboardData";

interface CategoriesViewProps {
  categories: CategoryItem[];
  products: ProductItem[];
  searchQuery: string;
  onAddCategory: (category: Omit<CategoryItem, "id">) => Promise<boolean>;
  onToggleCategoryStatus: (id: string) => Promise<void> | void;
  onBackToDashboard: () => void;
}

interface CategoryFormErrors {
  name?: string;
  slug?: string;
}

const STATUS_BADGE_CLASSES: Record<CategoryStatus, string> = {
  Active: "border-emerald-400/30 bg-emerald-500/15 text-emerald-300",
  Hidden: "border-slate-400/25 bg-white/6 text-slate-300",
};

function toSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function CategoriesView({
  categories,
  products,
  searchQuery,
  onAddCategory,
  onToggleCategoryStatus,
  onBackToDashboard,
}: CategoriesViewProps) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);
  const [status, setStatus] = useState<CategoryStatus>("Active");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<CategoryFormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  function clearFieldError(field: keyof CategoryFormErrors) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function resetForm() {
    setName("");
    setSlug("");
    setSlugEdited(false);
    setStatus("Active");
    setDescription("");
    setErrors({});
  }

  function handleNameChange(value: string) {
    setName(value);
    clearFieldError("name");
    if (!slugEdited) {
      setSlug(toSlug(value));
      clearFieldError("slug");
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;

    const trimmedName = name.trim();
    const normalizedSlug = toSlug(slug || trimmedName);
    const nextErrors: CategoryFormErrors = {};

    if (!trimmedName) {
      nextErrors.name = "Category name is required.";
    } else if (
      categories.some(
        (c) => c.name.trim().toLowerCase() === trimmedName.toLowerCase()
      )
    ) {
      nextErrors.name = "A category with this name already exists.";
    }

    if (!normalizedSlug) {
      nextErrors.slug = "Enter a valid URL slug.";
    } else if (categories.some((c) => c.slug === normalizedSlug)) {
      nextErrors.slug = "This category slug is already in use.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const ok = await onAddCategory({
        name: trimmedName,
        slug: normalizedSlug,
        description:
          description.trim() ||
          "Store item category created from Control Panel.",
        status,
      });
      if (ok) {
        resetForm();
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredCategories = normalizedQuery
    ? categories.filter(
        (c) =>
          c.name.toLowerCase().includes(normalizedQuery) ||
          c.slug.toLowerCase().includes(normalizedQuery) ||
          c.description.toLowerCase().includes(normalizedQuery)
      )
    : categories;

  return (
    <div className="animate-view-in">
      <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-slate-50 sm:text-[22px]">
            Store Categories
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-[13px]">
            Create and organize store item categories available across your
            product catalog
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToDashboard}
          className="cursor-pointer rounded-full border border-white/12 bg-white/4 px-3.5 py-1.5 text-xs font-medium whitespace-nowrap text-slate-200 transition hover:bg-white/8"
        >
          ← Back to Dashboard
        </button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 sm:mt-6 xl:grid-cols-3">
        <section className="rounded-[14px] border border-white/8 bg-[#101628]/78 p-4 shadow-[0_8px_30px_rgba(0,0,0,0.28)] backdrop-blur-md sm:p-6 xl:col-span-2">
          <h2 className="text-[15px] font-semibold text-slate-100">
            Create Category
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Active categories are immediately available when adding new store
            items.
          </p>

          <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col">
                <label
                  htmlFor="category-name"
                  className="mb-2 text-[12.5px] font-medium text-slate-200"
                >
                  Category Name
                </label>
                <input
                  id="category-name"
                  type="text"
                  value={name}
                  onChange={(e) => handleNameChange(e.target.value)}
                  placeholder="Gaming Gear"
                  aria-invalid={Boolean(errors.name)}
                  className={`${AUTH_INPUT_BASE} ${getInputBorderClass(Boolean(errors.name))}`}
                />
                {errors.name && (
                  <span role="alert" className="mt-1.5 text-xs text-rose-400">
                    {errors.name}
                  </span>
                )}
              </div>

              <div className="flex flex-col">
                <label
                  htmlFor="category-slug"
                  className="mb-2 text-[12.5px] font-medium text-slate-200"
                >
                  Slug
                </label>
                <input
                  id="category-slug"
                  type="text"
                  value={slug}
                  onChange={(e) => {
                    setSlugEdited(true);
                    setSlug(e.target.value);
                    clearFieldError("slug");
                  }}
                  placeholder="gaming-gear"
                  aria-invalid={Boolean(errors.slug)}
                  className={`${AUTH_INPUT_BASE} ${getInputBorderClass(Boolean(errors.slug))}`}
                />
                {errors.slug && (
                  <span role="alert" className="mt-1.5 text-xs text-rose-400">
                    {errors.slug}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col">
                <label
                  htmlFor="category-status"
                  className="mb-2 text-[12.5px] font-medium text-slate-200"
                >
                  Visibility Status
                </label>
                <select
                  id="category-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as CategoryStatus)}
                  className={`${AUTH_INPUT_BASE} cursor-pointer ${getInputBorderClass(false)}`}
                >
                  {CATEGORY_STATUSES.map((item) => (
                    <option
                      key={item}
                      value={item}
                      className="bg-[#101626] text-slate-100"
                    >
                      {item}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-col">
              <label
                htmlFor="category-description"
                className="mb-2 text-[12.5px] font-medium text-slate-200"
              >
                Description
              </label>
              <textarea
                id="category-description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the store items grouped under this category..."
                className={`w-full rounded-[9px] border bg-[#0e1220]/78 px-3.5 py-2.5 text-sm text-slate-50 placeholder:text-[#8b98ae]/85 outline-none transition duration-150 focus:bg-[#101626]/92 ${getInputBorderClass(false)}`}
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex h-10 cursor-pointer items-center justify-center rounded-[9px] border border-white/10 bg-white/4 px-4 text-xs font-medium text-slate-200 transition hover:bg-white/8"
              >
                Reset
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`${AUTH_SUBMIT_BTN} mt-0 h-10 w-auto px-5`}
              >
                {isSubmitting ? "Creating..." : "+ Create Category"}
              </button>
            </div>
          </form>
        </section>

        <section className="flex min-w-0 flex-col rounded-[14px] border border-white/8 bg-[#101628]/78 p-4 shadow-[0_8px_30px_rgba(0,0,0,0.28)] backdrop-blur-md sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-slate-100">
              Existing Categories
            </h2>
            <span className="shrink-0 rounded-full border border-cyan-400/30 bg-cyan-500/12 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
              {filteredCategories.length} total
            </span>
          </div>

          {filteredCategories.length > 0 ? (
            <ul className="mt-4 space-y-2.5">
              {filteredCategories.map((item) => {
                const itemCount = products.filter(
                  (p) => p.category === item.name
                ).length;
                return (
                  <li
                    key={item.id}
                    className="rounded-[10px] border border-white/6 bg-[#0b1020]/65 px-3.5 py-3 transition hover:border-white/12"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-slate-100">
                          {item.name}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-slate-400">
                          /{item.slug} • {itemCount}{" "}
                          {itemCount === 1 ? "item" : "items"}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${STATUS_BADGE_CLASSES[item.status]}`}
                      >
                        {item.status}
                      </span>
                    </div>

                    <p className="mt-1.5 line-clamp-2 text-[11.5px] text-slate-400">
                      {item.description}
                    </p>

                    <div className="mt-2.5 flex justify-end">
                      <button
                        type="button"
                        onClick={() => onToggleCategoryStatus(item.id)}
                        className="cursor-pointer text-[11px] font-medium text-cyan-400 transition hover:text-cyan-300"
                      >
                        {item.status === "Active" ? "Set Hidden" : "Set Active"}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-5 rounded-[10px] border border-white/6 bg-[#0b1020]/50 px-3.5 py-6 text-center text-xs text-slate-400">
              No categories match &ldquo;{searchQuery}&rdquo;.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
