import type { Metadata } from "next";
import { DashboardView } from "@/components/dashboard/DashboardView";

export const metadata: Metadata = {
  title: "Dashboard & Analytics — Store Control Panel",
  description:
    "Real-time store KPIs, sales velocity, conversion funnel, and operational alerts",
};

export default function DashboardPage() {
  return <DashboardView />;
}
