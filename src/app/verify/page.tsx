import { VerifyPage } from "@/screens/verifypage";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ name?: string; phone?: string }>;
}) {
  const params = await searchParams;

  return <VerifyPage initialName={params.name} initialPhone={params.phone} />;
}
