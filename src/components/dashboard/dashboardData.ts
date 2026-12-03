export type NavId = "dashboard" | "add-product" | "categories";

export interface NavItem {
  id: NavId;
  label: string;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    title: "CORE OPERATIONS",
    items: [
      { id: "dashboard", label: "Dashboard & Analytics" },
      { id: "add-product", label: "Add New Product" },
      { id: "categories", label: "Categories" },
    ],
  },
];

export interface KpiCardItem {
  label: string;
  value: string;
  subtext: string;
  trend: string;
  trendType: "positive" | "live";
}

export const KPI_CARDS: KpiCardItem[] = [
  {
    label: "Total Revenue",
    value: "$64,890",
    subtext: "$6,420 today • 312 orders",
    trend: "+16.4%",
    trendType: "positive",
  },
  {
    label: "Monthly Sales Trend",
    value: "$184.2K",
    subtext: "Avg Order Value: $148.50",
    trend: "+22.1%",
    trendType: "positive",
  },
  {
    label: "Conversion Rate",
    value: "4.38%",
    subtext: "Checkout completion: 71.2%",
    trend: "+0.6%",
    trendType: "positive",
  },
  {
    label: "Active Users",
    value: "1,842",
    subtext: "194 VIP Members online",
    trend: "• Live",
    trendType: "live",
  },
];

export type PresetSalesRange = "Week" | "Month" | "Year";
export type SalesRange = PresetSalesRange | "Custom";

export interface SalesPoint {
  label: string;
  value: number;
}

export const SALES_SERIES: Record<
  PresetSalesRange,
  { subtitle: string; points: SalesPoint[] }
> = {
  Week: {
    subtitle: "Gross sales volume across this week",
    points: [
      { label: "Mon", value: 7420 },
      { label: "Tue", value: 8650 },
      { label: "Wed", value: 8140 },
      { label: "Thu", value: 9880 },
      { label: "Fri", value: 11240 },
      { label: "Sat", value: 10320 },
      { label: "Sun", value: 9240 },
    ],
  },
  Month: {
    subtitle: "Gross sales volume across this month",
    points: [
      { label: "W1", value: 38400 },
      { label: "W2", value: 42100 },
      { label: "W3", value: 49300 },
      { label: "W4", value: 54400 },
    ],
  },
  Year: {
    subtitle: "Gross sales volume across this year",
    points: [
      { label: "Jan", value: 112400 },
      { label: "Feb", value: 118900 },
      { label: "Mar", value: 129500 },
      { label: "Apr", value: 134200 },
      { label: "May", value: 141800 },
      { label: "Jun", value: 148600 },
      { label: "Jul", value: 144300 },
      { label: "Aug", value: 156900 },
      { label: "Sep", value: 162400 },
      { label: "Oct", value: 171800 },
      { label: "Nov", value: 184200 },
      { label: "Dec", value: 196500 },
    ],
  },
};

function formatShortDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

function formatFullDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function seededValue(seed: number, base: number, variance: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  const frac = x - Math.floor(x);
  return Math.round(base + frac * variance);
}

/**
 * Builds deterministic sales chart points for any custom ISO date range (YYYY-MM-DD).
 */
export function buildCustomSalesSeries(
  startIso: string,
  endIso: string
): { subtitle: string; points: SalesPoint[] } {
  const start = new Date(`${startIso}T00:00:00Z`);
  const end = new Date(`${endIso}T00:00:00Z`);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
    return {
      subtitle: "Select a valid custom date range",
      points: SALES_SERIES.Week.points,
    };
  }

  const dayMs = 86_400_000;
  const totalDays = Math.round((end.getTime() - start.getTime()) / dayMs) + 1;
  const subtitle = `Gross sales volume from ${formatFullDate(start)} to ${formatFullDate(end)}`;

  if (totalDays === 1) {
    const daySeed = Math.floor(start.getTime() / dayMs);
    const slots = ["08:00", "11:00", "14:00", "17:00", "20:00", "23:00"];
    return {
      subtitle,
      points: slots.map((label, i) => ({
        label,
        value: seededValue(daySeed + i * 7, 1100, 2400),
      })),
    };
  }

  const bucketCount = Math.min(totalDays, totalDays <= 10 ? totalDays : 8);
  const stepDays = (totalDays - 1) / (bucketCount - 1);
  const scaleMultiplier = totalDays > 60 ? 5.5 : totalDays > 21 ? 2.4 : 1;

  const points: SalesPoint[] = [];
  for (let i = 0; i < bucketCount; i++) {
    const offsetDays = Math.round(i * stepDays);
    const pointDate = new Date(start.getTime() + offsetDays * dayMs);
    const seed = Math.floor(pointDate.getTime() / dayMs) + i * 13;
    points.push({
      label: formatShortDate(pointDate),
      value: seededValue(seed, 6800 * scaleMultiplier, 5600 * scaleMultiplier),
    });
  }

  return { subtitle, points };
}

export interface AlertItem {
  id: string;
  title: string;
  detail: string;
  tone: "amber" | "cyan" | "indigo";
}

export const REALTIME_ALERTS: AlertItem[] = [
  {
    id: "low-stock",
    title: "Low stock threshold reached",
    detail: "Vortex Watch Series 4 has 4 units left in warehouse",
    tone: "amber",
  },
  {
    id: "pending-orders",
    title: "5 priority orders queued",
    detail: "Express fulfillment SLA due within 2 hours",
    tone: "cyan",
  },
  {
    id: "reviews-flag",
    title: "2 customer reviews flagged",
    detail: "Awaiting store lead moderation approval",
    tone: "indigo",
  },
];

export const CATEGORY_STATUSES = ["Active", "Hidden"] as const;

export type CategoryStatus = (typeof CATEGORY_STATUSES)[number];

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  status: CategoryStatus;
}

export const INITIAL_CATEGORIES: CategoryItem[] = [
  {
    id: "cat-1",
    name: "Wearables",
    slug: "wearables",
    description: "Smartwatches, fitness trackers, and bands.",
    status: "Active",
  },
  {
    id: "cat-2",
    name: "Audio",
    slug: "audio",
    description: "Headphones, ANC earbuds, and portable speakers.",
    status: "Active",
  },
  {
    id: "cat-3",
    name: "Accessories",
    slug: "accessories",
    description: "Chargers, cables, cases, and mounts.",
    status: "Active",
  },
  {
    id: "cat-4",
    name: "Smart Home",
    slug: "smart-home",
    description: "Connected lighting, hubs, and sensors.",
    status: "Active",
  },
  {
    id: "cat-5",
    name: "Apparel",
    slug: "apparel",
    description: "Technical outerwear and everyday store merch.",
    status: "Active",
  },
];

export const PRODUCT_STATUSES = ["Active", "Draft", "Out of Stock"] as const;

export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export interface ProductItem {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: ProductStatus;
  description: string;
}

export const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: "prod-1",
    name: "Vortex Watch Series 4",
    category: "Wearables",
    price: 299,
    stock: 4,
    status: "Active",
    description: "AMOLED titanium smartwatch with 7-day battery life.",
  },
  {
    id: "prod-2",
    name: "Pulse ANC Studio Buds",
    category: "Audio",
    price: 149,
    stock: 38,
    status: "Active",
    description: "Spatial wireless earbuds with adaptive noise cancellation.",
  },
];
