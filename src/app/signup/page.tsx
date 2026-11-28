import { SignupPage } from "@/screens/signuppage";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ mode?: string }>;
}) {
  const params = await searchParams;
  const initialMode = params.mode === "signin" ? "signin" : "signup";

  return <SignupPage initialMode={initialMode} />;
}
