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

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "D&N Charme | Bujiteri & Takı Mağazası",
    template: "%s | D&N Charme",
  },
  description: "D&N Charme: Şık küpe, kolye, bileklik ve yüzük modelleri. Uygun fiyatlı bijuteri takılarla stilini tamamla.",
  keywords: [
    "D&N Charme",
    "dncharme",
    "bujiteri",
    "bijuteri",
    "takı",
    "küpe",
    "kolye",
    "bileklik",
    "yüzük",
    "takı mağazası",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "D&N Charme",
    title: "D&N Charme | Bujiteri & Takı Mağazası",
    description: "Şık takılar, küpe, kolye, bileklik ve daha fazlası.",
    images: [
      { url: "/logo.png", width: 1200, height: 630, alt: "D&N Charme" },
    ],
    locale: "tr_TR",
  },
  twitter: {
    card: "summary_large_image",
    title: "D&N Charme | Bujiteri & Takı",
    description: "Şık takılarla stilini tamamla.",
    images: ["/logo.png"],
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/logo.png",
  },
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
