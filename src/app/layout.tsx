import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "NKT — Create your account",
  description: "Everything you love, delivered fast. Join NKT in under a minute.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full bg-[#0b0c0e] text-white antialiased">{children}</body>
    </html>
  );
}
