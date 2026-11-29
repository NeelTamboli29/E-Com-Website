import type { Metadata } from "next";
import { CreateAccountCard } from "@/components/CreateAccountCard";

export const metadata: Metadata = {
  title: "Create Account — Workspace",
  description: "Register your store team credentials to get started",
};

export default function CreateAccountPage() {
  return <CreateAccountCard />;
}
