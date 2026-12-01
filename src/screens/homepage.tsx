import { HomeStorefront } from "@/components/HomeStorefront";

export function HomePage({
  initialOpenCheckout,
}: {
  initialOpenCheckout?: boolean;
}) {
  return <HomeStorefront initialOpenCheckout={initialOpenCheckout} />;
}

