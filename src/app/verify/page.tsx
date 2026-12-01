import { VerifyPage } from "@/screens/verifypage";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ name?: string; email?: string; phone?: string; redirect?: string }>;
}) {
  const params = await searchParams;

  return (
    <VerifyPage
      initialName={params.name}
      initialEmail={params.email}
      initialPhone={params.phone}
      redirectTo={params.redirect}
    />
  );
}
