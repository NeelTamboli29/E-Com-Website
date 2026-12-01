export interface AddressItem {
  id: string;
  label: string;
  recipient: string;
  line1: string;
  cityLine: string;
  phone: string;
  isDefault: boolean;
}

export const DEFAULT_ADDRESSES: AddressItem[] = [
  {
    id: "addr-1",
    label: "Home",
    recipient: "NKT Member",
    line1: "42 Indiranagar 100 Feet Rd, Apt 5B",
    cityLine: "Bengaluru, KA 560038",
    phone: "+91 98•••• ••210",
    isDefault: true,
  },
  {
    id: "addr-2",
    label: "Studio",
    recipient: "NKT Member",
    line1: "18 Koramangala 4th Block, Tech Park",
    cityLine: "Bengaluru, KA 560034",
    phone: "+91 98•••• ••210",
    isDefault: false,
  },
];

const WISHLIST_KEY = "nkt_wishlist";
const ADDRESSES_KEY = "nkt_addresses";
const GUEST_CART_KEY = "nkt_guest_cart";
const PREFS_EVENT = "nkt-prefs-change";

const EMPTY_WISHLIST: string[] = [];
const EMPTY_GUEST_CART: Record<string, number> = {};

let cachedWishlistRaw: string | null = null;
let cachedWishlist: string[] = EMPTY_WISHLIST;

let cachedAddressesRaw: string | null = null;
let cachedAddresses: AddressItem[] = DEFAULT_ADDRESSES;

export function getStoredWishlist(): string[] {
  if (typeof window === "undefined") return EMPTY_WISHLIST;
  try {
    const raw = window.localStorage.getItem(WISHLIST_KEY);
    if (raw === cachedWishlistRaw) return cachedWishlist;
    cachedWishlistRaw = raw;
    if (!raw) {
      cachedWishlist = EMPTY_WISHLIST;
      return cachedWishlist;
    }
    const parsed = JSON.parse(raw);
    cachedWishlist = Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : EMPTY_WISHLIST;
    return cachedWishlist;
  } catch {
    return EMPTY_WISHLIST;
  }
}

export function getServerWishlistSnapshot(): string[] {
  return EMPTY_WISHLIST;
}

export function setStoredWishlist(items: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(items);
    window.localStorage.setItem(WISHLIST_KEY, raw);
    cachedWishlistRaw = raw;
    cachedWishlist = items;
    window.dispatchEvent(new Event(PREFS_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function getStoredAddresses(): AddressItem[] {
  if (typeof window === "undefined") return DEFAULT_ADDRESSES;
  try {
    const raw = window.localStorage.getItem(ADDRESSES_KEY);
    if (raw === cachedAddressesRaw) return cachedAddresses;
    cachedAddressesRaw = raw;
    if (!raw) {
      cachedAddresses = DEFAULT_ADDRESSES;
      return cachedAddresses;
    }
    const parsed = JSON.parse(raw);
    cachedAddresses =
      Array.isArray(parsed) && parsed.length > 0 ? (parsed as AddressItem[]) : DEFAULT_ADDRESSES;
    return cachedAddresses;
  } catch {
    return DEFAULT_ADDRESSES;
  }
}

export function getServerAddressesSnapshot(): AddressItem[] {
  return DEFAULT_ADDRESSES;
}

export function setStoredAddresses(items: AddressItem[]): void {
  if (typeof window === "undefined") return;
  try {
    const raw = JSON.stringify(items);
    window.localStorage.setItem(ADDRESSES_KEY, raw);
    cachedAddressesRaw = raw;
    cachedAddresses = items;
    window.dispatchEvent(new Event(PREFS_EVENT));
  } catch {
    // ignore storage errors
  }
}

export function subscribePrefs(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(PREFS_EVENT, onStoreChange);
  window.addEventListener("storage", onStoreChange);
  return () => {
    window.removeEventListener(PREFS_EVENT, onStoreChange);
    window.removeEventListener("storage", onStoreChange);
  };
}

export function getGuestCart(): Record<string, number> {
  if (typeof window === "undefined") return EMPTY_GUEST_CART;
  try {
    const raw = window.localStorage.getItem(GUEST_CART_KEY);
    if (!raw) return EMPTY_GUEST_CART;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const clean: Record<string, number> = {};
    for (const [sku, qty] of Object.entries(parsed)) {
      if (typeof qty === "number" && Number.isInteger(qty) && qty > 0) {
        clean[sku] = qty;
      }
    }
    return clean;
  } catch {
    return EMPTY_GUEST_CART;
  }
}

export function setGuestCart(cart: Record<string, number>): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cart));
  } catch {
    // ignore storage errors
  }
}

export function clearGuestCart(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(GUEST_CART_KEY);
  } catch {
    // ignore storage errors
  }
}
