import { HomePage } from "@/screens/homepage";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  const params = await searchParams;
  return <HomePage initialOpenCheckout={params.checkout === "1"} />;
}
