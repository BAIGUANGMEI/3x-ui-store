import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FlowPass",
  description: "A Stripe-powered storefront for instant 3x-ui subscriptions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hans" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
