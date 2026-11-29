import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sign In — Workspace",
  description: "Enter your credentials to access your workspace",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#090d1a] font-sans text-slate-50 antialiased">
        {children}
      </body>
    </html>
  );
}
