import { readAuthToken, type SessionUser } from "@/components/authShared";
import type {
  CategoryItem,
  CategoryStatus,
  ProductItem,
  ProductStatus,
} from "@/components/dashboard/dashboardData";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:4000";

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  withAuth = false
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body) {
    headers.set("Content-Type", "application/json");
  }
  if (withAuth) {
    const token = readAuthToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiError(
      "Cannot reach Admin Backend. Make sure it is running on port 4000.",
      0
    );
  }

  const payload = (await response.json().catch(() => ({}))) as {
    error?: string;
  };
  if (!response.ok) {
    throw new ApiError(
      payload.error || `Request failed (${response.status}).`,
      response.status
    );
  }

  return payload as T;
}

export interface AuthResponse {
  token: string;
  user: SessionUser;
}

export function apiLogin(email: string, password: string) {
  return apiRequest<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export function apiRegister(data: {
  name: string;
  email: string;
  password: string;
  role: string;
}) {
  return apiRequest<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export function apiGetMe() {
  return apiRequest<{ user: SessionUser }>("/api/auth/me", {}, true);
}

export function apiUpdateProfile(data: SessionUser) {
  return apiRequest<{ user: SessionUser }>(
    "/api/profile",
    {
      method: "PATCH",
      body: JSON.stringify(data),
    },
    true
  );
}

export function apiGetCategories() {
  return apiRequest<{ categories: CategoryItem[] }>("/api/categories");
}

export function apiCreateCategory(data: {
  name: string;
  slug: string;
  description: string;
  status: CategoryStatus;
}) {
  return apiRequest<{ category: CategoryItem }>(
    "/api/categories",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
    true
  );
}

export function apiUpdateCategoryStatus(id: string, status: CategoryStatus) {
  return apiRequest<{ category: CategoryItem }>(
    `/api/categories/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ status }),
    },
    true
  );
}

export function apiGetProducts() {
  return apiRequest<{ products: ProductItem[] }>("/api/products");
}

export function apiCreateProduct(data: {
  name: string;
  category: string;
  price: number;
  stock: number;
  status: ProductStatus;
  description: string;
}) {
  return apiRequest<{ product: ProductItem }>(
    "/api/products",
    {
      method: "POST",
      body: JSON.stringify(data),
    },
    true
  );
}
