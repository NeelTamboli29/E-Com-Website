"use client";

import { useState, type FormEvent } from "react";
import {
  AUTH_INPUT_BASE,
  AUTH_SUBMIT_BTN,
  getInputBorderClass,
} from "@/components/authShared";
import {
  PRODUCT_CATEGORIES,
  PRODUCT_STATUSES,
  type ProductItem,
  type ProductStatus,
} from "@/components/dashboard/dashboardData";

interface AddNewProductViewProps {
  products: ProductItem[];
  searchQuery: string;
  onAddProduct: (product: ProductItem) => void;
  onBackToDashboard: () => void;
}

interface ProductFormErrors {
  name?: string;
  sku?: string;
  price?: string;
  stock?: string;
}

const STATUS_BADGE_CLASSES: Record<ProductStatus, string> = {
  Active: "border-emerald-400/30 bg-emerald-500/15 text-emerald-300",
  Draft: "border-amber-400/30 bg-amber-500/15 text-amber-300",
  "Out of Stock": "border-rose-400/30 bg-rose-500/15 text-rose-300",
};

export function AddNewProductView({
  products,
  searchQuery,
  onAddProduct,
  onBackToDashboard,
}: AddNewProductViewProps) {
  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [category, setCategory] = useState<string>(PRODUCT_CATEGORIES[0]);
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");
  const [status, setStatus] = useState<ProductStatus>("Active");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<ProductFormErrors>({});

  function clearFieldError(field: keyof ProductFormErrors) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function resetForm() {
    setName("");
    setSku("");
    setCategory(PRODUCT_CATEGORIES[0]);
    setPrice("");
    setStock("");
    setStatus("Active");
    setDescription("");
    setErrors({});
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const nextErrors: ProductFormErrors = {};
    const trimmedName = name.trim();
    const trimmedSku = sku.trim().toUpperCase();
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (!trimmedName) {
      nextErrors.name = "Product name is required.";
    }
    if (!trimmedSku) {
      nextErrors.sku = "SKU is required.";
    }
    if (!price.trim() || Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      nextErrors.price = "Enter a valid price greater than 0.";
    }
    if (
      !stock.trim() ||
      !Number.isInteger(parsedStock) ||
      parsedStock < 0
    ) {
      nextErrors.stock = "Enter a non-negative whole number.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onAddProduct({
      id: `prod-${Date.now()}`,
      name: trimmedName,
      sku: trimmedSku,
      category,
      price: parsedPrice,
      stock: parsedStock,
      status,
      description: description.trim() || "Added from Store Control Panel.",
    });
    resetForm();
  }

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProducts = normalizedQuery
    ? products.filter(
        (p) =>
          p.name.toLowerCase().includes(normalizedQuery) ||
          p.sku.toLowerCase().includes(normalizedQuery) ||
          p.category.toLowerCase().includes(normalizedQuery)
      )
    : products;

  return (
    <div className="animate-view-in">
      <div className="flex flex-wrap items-start justify-between gap-3 sm:gap-4">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-slate-50 sm:text-[22px]">
            Add New Product
          </h1>
          <p className="mt-1 text-xs text-slate-400 sm:text-[13px]">
            Create a storefront listing with SKU, pricing, inventory stock, and
            status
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
            Product Details
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Fields marked below are added directly to your active session
            catalog.
          </p>

          <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col">
                <label
                  htmlFor="product-name"
                  className="mb-2 text-[12.5px] font-medium text-slate-200"
                >
                  Product Name
                </label>
                <input
                  id="product-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError("name");
                  }}
                  placeholder="Vortex Studio Headphones"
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
                  htmlFor="product-sku"
                  className="mb-2 text-[12.5px] font-medium text-slate-200"
                >
                  SKU Code
                </label>
                <input
                  id="product-sku"
                  type="text"
                  value={sku}
                  onChange={(e) => {
                    setSku(e.target.value);
                    clearFieldError("sku");
                  }}
                  placeholder="VTX-AUD-501"
                  aria-invalid={Boolean(errors.sku)}
                  className={`${AUTH_INPUT_BASE} uppercase ${getInputBorderClass(Boolean(errors.sku))}`}
                />
                {errors.sku && (
                  <span role="alert" className="mt-1.5 text-xs text-rose-400">
                    {errors.sku}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="flex flex-col">
                <label
                  htmlFor="product-category"
                  className="mb-2 text-[12.5px] font-medium text-slate-200"
                >
                  Category
                </label>
                <select
                  id="product-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className={`${AUTH_INPUT_BASE} cursor-pointer ${getInputBorderClass(false)}`}
                >
                  {PRODUCT_CATEGORIES.map((item) => (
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

              <div className="flex flex-col">
                <label
                  htmlFor="product-price"
                  className="mb-2 text-[12.5px] font-medium text-slate-200"
                >
                  Price (USD)
                </label>
                <input
                  id="product-price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    clearFieldError("price");
                  }}
                  placeholder="199.00"
                  aria-invalid={Boolean(errors.price)}
                  className={`${AUTH_INPUT_BASE} ${getInputBorderClass(Boolean(errors.price))}`}
                />
                {errors.price && (
                  <span role="alert" className="mt-1.5 text-xs text-rose-400">
                    {errors.price}
                  </span>
                )}
              </div>

              <div className="flex flex-col">
                <label
                  htmlFor="product-stock"
                  className="mb-2 text-[12.5px] font-medium text-slate-200"
                >
                  Stock Qty
                </label>
                <input
                  id="product-stock"
                  type="number"
                  min="0"
                  step="1"
                  value={stock}
                  onChange={(e) => {
                    setStock(e.target.value);
                    clearFieldError("stock");
                  }}
                  placeholder="25"
                  aria-invalid={Boolean(errors.stock)}
                  className={`${AUTH_INPUT_BASE} ${getInputBorderClass(Boolean(errors.stock))}`}
                />
                {errors.stock && (
                  <span role="alert" className="mt-1.5 text-xs text-rose-400">
                    {errors.stock}
                  </span>
                )}
              </div>

              <div className="flex flex-col">
                <label
                  htmlFor="product-status"
                  className="mb-2 text-[12.5px] font-medium text-slate-200"
                >
                  Status
                </label>
                <select
                  id="product-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ProductStatus)}
                  className={`${AUTH_INPUT_BASE} cursor-pointer ${getInputBorderClass(false)}`}
                >
                  {PRODUCT_STATUSES.map((item) => (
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
                htmlFor="product-description"
                className="mb-2 text-[12.5px] font-medium text-slate-200"
              >
                Description
              </label>
              <textarea
                id="product-description"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Key features, materials, warranty, and highlights..."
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
                className={`${AUTH_SUBMIT_BTN} mt-0 h-10 w-auto px-5`}
              >
                + Publish Product
              </button>
            </div>
          </form>
        </section>

        <section className="flex min-w-0 flex-col rounded-[14px] border border-white/8 bg-[#101628]/78 p-4 shadow-[0_8px_30px_rgba(0,0,0,0.28)] backdrop-blur-md sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-semibold text-slate-100">
              Catalog Preview
            </h2>
            <span className="shrink-0 rounded-full border border-cyan-400/30 bg-cyan-500/12 px-2.5 py-0.5 text-[11px] font-medium text-cyan-300">
              {filteredProducts.length} items
            </span>
          </div>

          {filteredProducts.length > 0 ? (
            <ul className="mt-4 space-y-2.5">
              {filteredProducts.map((item) => (
                <li
                  key={item.id}
                  className="rounded-[10px] border border-white/6 bg-[#0b1020]/65 px-3.5 py-3 transition hover:border-white/12"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-semibold text-slate-100">
                        {item.name}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {item.sku} • {item.category}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 text-[10.5px] font-medium ${STATUS_BADGE_CLASSES[item.status]}`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-300">
                    <span className="font-semibold text-cyan-300">
                      ${item.price.toFixed(2)}
                    </span>
                    <span className="text-slate-400">
                      {item.stock} in stock
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-5 rounded-[10px] border border-white/6 bg-[#0b1020]/50 px-3.5 py-6 text-center text-xs text-slate-400">
              No products match &ldquo;{searchQuery}&rdquo;.
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
