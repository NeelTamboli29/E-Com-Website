import { ProfileView } from "@/components/ProfileView";

export function ProfilePage({
  initialTab,
}: {
  initialTab?: "info" | "addresses" | "orders" | "signout";
}) {
  return <ProfileView initialTab={initialTab} />;
}

