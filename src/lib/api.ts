import { clearStoredAuthUser, getStoredAuthUser } from "@/lib/auth-state";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "http://localhost:3000";

export interface BackendUser {
  user_id: string;
  name: string;
  email: string;
  role: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: BackendUser;
}

export interface BackendProduct {
  product_id: string;
  sku: string;
  title: string;
  subtitle?: string;
  category: string;
  unit_price: number;
  gst_rate: number;
  stock: number;
  status: string;
}

export interface PricingSummary {
  subtotal: number;
  discount_amount: number;
  taxable_amount: number;
  gst_amount: number;
  shipping_fee: number;
  grand_total: number;
}

export interface BackendCartItem {
  sku: string;
  title: string;
  unit_price: number;
  gst_rate: number;
  quantity: number;
}

export interface BackendCart {
  user_id: string;
  items: BackendCartItem[];
  pricing_summary: PricingSummary;
}

export interface BackendCheckout {
  checkout_id: string;
  user_id: string;
  items: BackendCartItem[];
  shipping_address: string;
  coupon_code: string | null;
  pricing_summary: PricingSummary;
  status: string;
  created_at: string;
}

export interface BackendPaymentIntent {
  payment_id: string;
  checkout_id: string;
  user_id: string;
  payment_method: string;
  amount: number;
  currency: string;
  status: string;
}

export interface BackendOrder {
  order_id: string;
  user_id: string;
  checkout_id: string;
  payment_id: string;
  items: BackendCartItem[];
  pricing_summary: PricingSummary;
  shipping_address: string;
  status: string;
  created_at: string;
}

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(message: string, status: number, code = "REQUEST_FAILED") {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

interface RequestOptions extends RequestInit {
  token?: string;
  skipAuthClearOn401?: boolean;
  isSameOrigin?: boolean;
}

async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { token, skipAuthClearOn401, isSameOrigin, headers, ...rest } = options;
  const authToken = token ?? getStoredAuthUser()?.accessToken;
  const url = isSameOrigin ? path : `${API_BASE_URL}${path}`;

  const mergedHeaders = new Headers(headers);
  if (rest.body && !mergedHeaders.has("Content-Type")) {
    mergedHeaders.set("Content-Type", "application/json");
  }
  if (authToken && !mergedHeaders.has("Authorization")) {
    mergedHeaders.set("Authorization", `Bearer ${authToken}`);
  }

  let response: Response;
  try {
    response = await fetch(url, {
      ...rest,
      headers: mergedHeaders,
    });
  } catch {
    throw new ApiError(
      `Unable to reach store-backend at ${API_BASE_URL}. Make sure the backend server is running.`,
      0,
      "NETWORK_ERROR"
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const code = data?.error?.code ?? "REQUEST_FAILED";
    const message = data?.error?.message ?? `Request failed (${response.status})`;
    if (response.status === 401 && !skipAuthClearOn401) {
      clearStoredAuthUser();
    }
    throw new ApiError(message, response.status, code);
  }

  return data as T;
}

export function apiRegister(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<BackendUser> {
  return apiRequest<BackendUser>("/v1/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuthClearOn401: true,
  });
}

export function apiLogin(payload: {
  email: string;
  password: string;
}): Promise<LoginResponse> {
  return apiRequest<LoginResponse>("/v1/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
    skipAuthClearOn401: true,
  });
}

export function apiGetMe(token?: string): Promise<BackendUser> {
  return apiRequest<BackendUser>("/v1/auth/me", { token });
}

export function apiListProducts(params?: {
  category?: string;
  q?: string;
}): Promise<{ count: number; results: BackendProduct[] }> {
  const qs = new URLSearchParams();
  if (params?.category) qs.set("category", params.category);
  if (params?.q) qs.set("q", params.q);
  const query = qs.toString();
  return apiRequest<{ count: number; results: BackendProduct[] }>(
    `/v1/products${query ? `?${query}` : ""}`
  );
}

export function apiGetCart(couponCode?: string): Promise<BackendCart> {
  const qs = couponCode ? `?coupon_code=${encodeURIComponent(couponCode)}` : "";
  return apiRequest<BackendCart>(`/v1/carts${qs}`);
}

export function apiAddCartItem(payload: {
  sku: string;
  quantity: number;
}): Promise<BackendCart> {
  return apiRequest<BackendCart>("/v1/carts/items", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function apiUpdateCartItem(
  sku: string,
  quantity: number
): Promise<BackendCart> {
  return apiRequest<BackendCart>(`/v1/carts/items/${encodeURIComponent(sku)}`, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  });
}

export function apiRemoveCartItem(sku: string): Promise<BackendCart> {
  return apiRequest<BackendCart>(`/v1/carts/items/${encodeURIComponent(sku)}`, {
    method: "DELETE",
  });
}

export function apiCreateCheckout(payload: {
  shipping_address: string;
  coupon_code?: string;
}): Promise<BackendCheckout> {
  return apiRequest<BackendCheckout>("/v1/carts/checkout", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function apiReserveInventory(payload: {
  checkout_id: string;
  sku: string;
  quantity: number;
  ttl_seconds?: number;
}): Promise<{ reservation_id: string; checkout_id: string; sku: string; quantity: number }> {
  return apiRequest("/v1/inventory/reserve", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function apiCreatePaymentIntent(
  payload: { checkout_id: string; payment_method: string },
  idempotencyKey: string
): Promise<BackendPaymentIntent> {
  return apiRequest<BackendPaymentIntent>("/v1/payments/intents", {
    method: "POST",
    headers: { "Idempotency-Key": idempotencyKey },
    body: JSON.stringify(payload),
  });
}

export function apiCapturePayment(payload: {
  payment_id: string;
  captured_amount: number;
}): Promise<{ received: boolean; order_id?: string; status?: string }> {
  return apiRequest("/api/payments/capture", {
    method: "POST",
    body: JSON.stringify(payload),
    isSameOrigin: true,
  });
}

export function apiListOrders(): Promise<{ count: number; results: BackendOrder[] }> {
  return apiRequest<{ count: number; results: BackendOrder[] }>("/v1/orders");
}

export function apiCancelOrder(orderId: string): Promise<BackendOrder> {
  return apiRequest<BackendOrder>(`/v1/orders/${encodeURIComponent(orderId)}/cancellations`, {
    method: "POST",
  });
}
