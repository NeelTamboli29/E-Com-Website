import { ProfilePage } from "@/screens/profilepage";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const initialTab =
    params.tab === "orders" ||
    params.tab === "addresses" ||
    params.tab === "info" ||
    params.tab === "signout"
      ? params.tab
      : undefined;

  return <ProfilePage initialTab={initialTab} />;
}
