"use client";

import { useState } from "react";
import Link from "next/link";
import { Banknote, CheckCircle2, MapPin, Tag, X } from "lucide-react";
import {
  ApiError,
  BackendCartItem,
  PricingSummary,
  apiCapturePayment,
  apiCreateCheckout,
  apiCreatePaymentIntent,
  apiGetCart,
  apiReserveInventory,
} from "@/lib/api";

function formatInr(amount: number) {
  return `₹${amount.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

export function CheckoutModal({
  open,
  items,
  initialPricing,
  defaultAddress,
  onClose,
  onOrderSuccess,
}: {
  open: boolean;
  items: BackendCartItem[];
  initialPricing: PricingSummary;
  defaultAddress: string;
  onClose: () => void;
  onOrderSuccess: (orderId: string) => void;
}) {
  const [shippingAddress, setShippingAddress] = useState(defaultAddress);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [pricing, setPricing] = useState<PricingSummary>(initialPricing);
  const [couponLoading, setCouponLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    total: number;
    address: string;
  } | null>(null);

  if (!open) return null;

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    setError(null);
    if (!code) {
      setAppliedCoupon(null);
      setPricing(initialPricing);
      return;
    }

    setCouponLoading(true);
    try {
      const cart = await apiGetCart(code);
      if (cart.pricing_summary.discount_amount <= 0) {
        setAppliedCoupon(null);
        setPricing(cart.pricing_summary);
        setError("Coupon is invalid or minimum order value (₹3,000) is not met.");
      } else {
        setAppliedCoupon(code);
        setPricing(cart.pricing_summary);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not validate coupon.");
    } finally {
      setCouponLoading(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (shippingAddress.trim().length < 5) {
      setError("Please enter a complete delivery address.");
      return;
    }

    setSubmitting(true);
    try {
      const couponToSend = (appliedCoupon || couponInput.trim().toUpperCase()) || undefined;
      const checkout = await apiCreateCheckout({
        shipping_address: shippingAddress.trim(),
        coupon_code: couponToSend,
      });

      await Promise.all(
        checkout.items.map((item) =>
          apiReserveInventory({
            checkout_id: checkout.checkout_id,
            sku: item.sku,
            quantity: item.quantity,
            ttl_seconds: 600,
          })
        )
      );

      const idempotencyKey = `idem_${checkout.checkout_id}_${Date.now()}`;
      const payment = await apiCreatePaymentIntent(
        {
          checkout_id: checkout.checkout_id,
          payment_method: "cod",
        },
        idempotencyKey
      );

      const captureRes = await apiCapturePayment({
        payment_id: payment.payment_id,
        captured_amount: payment.amount,
      });

      const orderId = captureRes.order_id ?? `ord_${Date.now()}`;
      setConfirmedOrder({
        orderId,
        total: checkout.pricing_summary.grand_total,
        address: checkout.shipping_address,
      });
      onOrderSuccess(orderId);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Checkout failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-lg overflow-hidden rounded-[26px] border border-white/20 bg-[#121318] p-6 shadow-2xl sm:p-7">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close checkout"
          className="absolute right-5 top-5 rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        {confirmedOrder ? (
          <div className="py-4 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <h2 className="mt-4 text-2xl font-semibold text-white">Order confirmed</h2>
            <p className="mt-1.5 text-xs text-zinc-400">
              Order ID: <span className="font-mono text-zinc-200">{confirmedOrder.orderId}</span>
            </p>
            <div className="mt-5 rounded-2xl border border-white/12 bg-white/[0.03] p-4 text-left text-xs text-zinc-300">
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Cash on Delivery</span>
                <span className="text-sm font-semibold text-white">
                  {formatInr(confirmedOrder.total)}
                </span>
              </div>
              <div className="mt-2 border-t border-white/10 pt-2">
                <span className="text-zinc-400">Delivering to:</span>
                <p className="mt-0.5 text-zinc-200">{confirmedOrder.address}</p>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <Link
                href="/profile?tab=orders"
                onClick={onClose}
                className="flex-1 rounded-full bg-gradient-to-b from-white via-zinc-100 to-zinc-300 py-3 text-sm font-semibold text-zinc-950"
              >
                View my orders
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-full border border-white/20 bg-white/[0.05] py-3 text-sm font-medium text-white hover:bg-white/[0.1]"
              >
                Continue shopping
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handlePlaceOrder} className="space-y-5">
            <div>
              <h2 className="text-xl font-semibold text-white">Complete your order</h2>
              <p className="mt-1 text-xs text-zinc-400">
                {items.reduce((s, i) => s + i.quantity, 0)} item(s) ready for express dispatch.
              </p>
            </div>

            {/* Shipping address */}
            <div>
              <label
                htmlFor="checkout-address"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-300"
              >
                <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                Delivery address
              </label>
              <input
                id="checkout-address"
                type="text"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="House / Street, City, State, PIN"
                className="w-full rounded-xl border border-white/18 bg-white/[0.05] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-white/50"
              />
            </div>

            {/* Coupon code */}
            <div>
              <label
                htmlFor="checkout-coupon"
                className="mb-1.5 flex items-center justify-between text-xs font-medium text-zinc-300"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5 text-zinc-400" />
                  Promo code
                </span>
                <span className="text-[11px] text-zinc-500">Try WELCOME500 (min ₹3,000)</span>
              </label>
              <div className="flex gap-2">
                <input
                  id="checkout-coupon"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="WELCOME500"
                  className="flex-1 rounded-xl border border-white/18 bg-white/[0.05] px-3.5 py-2 text-sm uppercase text-white placeholder:normal-case placeholder:text-zinc-500 outline-none focus:border-white/50"
                />
                <button
                  type="button"
                  disabled={couponLoading}
                  onClick={() => void handleApplyCoupon()}
                  className="rounded-xl border border-white/20 bg-white/[0.07] px-4 py-2 text-xs font-medium text-white transition hover:bg-white/[0.14] disabled:opacity-50"
                >
                  {couponLoading ? "..." : "Apply"}
                </button>
              </div>
              {appliedCoupon && (
                <p className="mt-1 text-[11px] text-emerald-400">
                  Coupon {appliedCoupon} applied ({formatInr(pricing.discount_amount)} off)
                </p>
              )}
            </div>

            {/* Payment method (COD only) */}
            <div>
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                <Banknote className="h-3.5 w-3.5 text-zinc-400" />
                Payment method
              </span>
              <div className="flex items-center justify-between rounded-xl border border-white/30 bg-white/[0.07] px-3.5 py-2.5">
                <div>
                  <p className="text-xs font-semibold text-white">Cash on Delivery (COD)</p>
                  <p className="text-[11px] text-zinc-400">Pay when your order is delivered</p>
                </div>
                <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-zinc-950">
                  Selected
                </span>
              </div>
            </div>

            {/* Pricing summary */}
            <div className="space-y-1.5 rounded-2xl border border-white/12 bg-white/[0.03] p-4 text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>Subtotal</span>
                <span className="text-zinc-200">{formatInr(pricing.subtotal)}</span>
              </div>
              {pricing.discount_amount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Discount</span>
                  <span>-{formatInr(pricing.discount_amount)}</span>
                </div>
              )}
              <div className="flex justify-between text-zinc-400">
                <span>GST (18%)</span>
                <span className="text-zinc-200">{formatInr(pricing.gst_amount)}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Shipping</span>
                <span className="text-zinc-200">
                  {pricing.shipping_fee === 0 ? "Free" : formatInr(pricing.shipping_fee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-semibold text-white">
                <span>Total</span>
                <span>{formatInr(pricing.grand_total)}</span>
              </div>
            </div>

            {error && (
              <p className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs text-red-200">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || items.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-b from-white via-zinc-100 to-zinc-300 py-3.5 text-sm font-semibold text-zinc-950 shadow-[0_0_24px_rgba(255,255,255,0.22)] transition hover:brightness-105 disabled:opacity-60"
            >
              <Banknote className="h-4 w-4" />
              {submitting
                ? "Placing COD order..."
                : `Place COD order (${formatInr(pricing.grand_total)})`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
