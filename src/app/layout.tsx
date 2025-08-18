import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SessionProviderClient from "@/components/SessionProviderClient";
import { CartProvider } from "@/store/cart";
import CookieConsent from "../components/CookieConsent";
import VisitorHeartbeat from "@/components/VisitorHeartbeat";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "D&N Charme | Bujiteri ",
    template: "%s | D&N Charme",
  },
  description: "Next.js + Tailwind ile e‑ticaret altyapısı",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 text-gray-900`}>
        <CartProvider>
          <SessionProviderClient>
            <Suspense fallback={null}>
              <Header />
            </Suspense>
            <VisitorHeartbeat />
            <CookieConsent />
            <Suspense fallback={null}>
              <main className="min-h-[calc(100vh-56px)]">{children}</main>
            </Suspense>
            <Footer />
          </SessionProviderClient>
        </CartProvider>
      </body>
    </html>
  );
}
