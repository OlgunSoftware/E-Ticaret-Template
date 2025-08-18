"use client";
import { Suspense, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import SearchBar from "./nav/SearchBar";
import Logo from "./Logo";
import { IconMenu, IconClose, IconSearch, IconHeart, IconUser, IconCart, IconChevronDown } from "./icons";
import { useCart } from "@/store/cart";

const nav = [
  { label: "Charm’lar", href: "/products?category=Charm" },
  { label: "Bileklik", href: "/products?category=Bileklik" },
  { label: "Pandora", href: "/products?category=Pandora" },
  { label: "Çelik Kolyeler", href: "/products?category=Çelik Kolyeler" },
  { label: "Kolyeler", href: "/products?category=Kolyeler" },
];

function HeaderIcon({
  label,
  href,
  children,
  isFavorite = false,
}: {
  label: string;
  href: string;
  children: React.ReactNode;
  isFavorite?: boolean;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={[
        "relative inline-flex h-10 w-10 items-center justify-center rounded-full",
        "transition-all duration-200",
        isFavorite 
          ? "text-gray-700 hover:text-red-600 hover:bg-red-50 ring-1 ring-transparent hover:ring-red-200" 
          : "text-gray-700",
        "group"
      ].join(" ")}
    >
      {children}
    </Link>
  );
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCategory = searchParams ? searchParams.get('category') : null;
  const { data: session } = useSession();
  const accountHref = session?.user ? "/account/me" : "/account";
  const isAdmin = (session?.user as any)?.role === 'admin' || (session?.user as any)?.role === 'staff';
  // cart context for badge
  let cartCount = 0;
  try {
    const cart = useCart();
    cartCount = cart.state.items.reduce((s, i) => s + (i.quantity || 0), 0);
  } catch (e) {
    // if provider not mounted yet, ignore
    cartCount = 0;
  }

  return (
    <Suspense fallback={null}>
    <header className="sticky top-0 z-50 bg-white shadow-md overflow-hidden">
      {/* Middle: logo + search + icons */}
      <div className="bg-white">
        <div className="w-full h-24 px-4 sm:px-6 lg:px-8 grid grid-cols-[auto_1fr_auto] items-center gap-4 mb-2">
          {/* Left: Hamburger + Logo */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Menüyü aç"
              className="md:hidden rounded-md border px-2 py-2"
              onClick={() => setMobileOpen(true)}
            >
              <IconMenu className="h-5 w-5" />
            </button>
            <Logo />
          </div>

          {/* Center: Search (desktop centered) */}
          <div className="hidden md:block">
            <SearchBar className="w-full max-w-[640px] mx-auto" />
          </div>

          {/* Right: Icons */}
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              aria-label="Ara"
              className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-full text-gray-700"
              onClick={() => setMobileOpen(true)}
            >
              <IconSearch className="h-6 w-6" />
            </button>
            <HeaderIcon label="Favoriler" href="/favorites" isFavorite={true}>
              <IconHeart className="h-6 w-6 [fill:none] group-hover:[fill:currentColor]" />
            </HeaderIcon>
            <HeaderIcon label="Hesabım" href={accountHref}>
              <IconUser className="h-6 w-6" />
            </HeaderIcon>
            {isAdmin && (
              <div className="flex items-center gap-2">
                <Link href="/admin" className="px-3 py-1.5 rounded-full text-xs bg-gray-100 text-gray-700 hover:bg-gray-200">Yönetim</Link>
              </div>
            )}
            <HeaderIcon label="Sepeti Göster" href="/cart">
              <div className="relative">
                <IconCart className="h-6 w-6" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex items-center justify-center w-5 h-5 rounded-full bg-red-600 text-white text-[11px] font-medium">
                    {cartCount}
                  </span>
                )}
              </div>
            </HeaderIcon>
          </div>
        </div>

        {/* Bottom: main nav - DİKEY ALAN ARTIRILDI */}
        <nav className="w-full px-4 sm:px-6 lg:px-8 flex items-center overflow-x-auto">
          <ul className="flex items-center gap-7 whitespace-nowrap">
            {nav.map((item) => {
              // parse item.href to extract pathname and category param (if present)
              let itemPath = item.href;
              let itemCategory: string | null = null;
              try {
                const u = new URL(item.href, 'http://example.com');
                itemPath = u.pathname;
                itemCategory = u.searchParams.get('category');
              } catch (e) {
                // leave itemPath as-is
              }

              const pathMatches = pathname?.startsWith(itemPath);
              const isActive = pathMatches && (itemCategory ? (currentCategory && itemCategory.toLowerCase() === currentCategory.toLowerCase()) : true);

              return (
                <li key={item.label} className="flex items-center">
                  <Link
                    href={item.href}
                    aria-haspopup="true"
                    aria-expanded="false"
                    aria-current={isActive ? "page" : undefined}
                    className="group relative inline-flex items-center h-16 px-3"
                  >
                    <span className={[
                      "font-gotham tracking-[1px]",
                      "text-[14px] md:text-[15px] lg:text-[16px]",
                      "text-gray-800 group-hover:text-black transition-colors duration-200",
                      "pt-1"
                    ].join(" ")}>
                      {item.label}
                    </span>
                    {/* Bottom bar */}
                    <span
                      className={`
                        absolute bottom-2 left-0 h-0.75 bg-black
                        transition-all duration-300 ease-out
                        ${isActive ? "w-full" : "w-0 group-hover:w-full"}
                      `}
                    />
                  </Link>
                  <button
                    type="button"
                    aria-label="Alt menüyü aç"
                    className="ml-2 p-1.5 rounded-full text-gray-500 hover:text-gray-800 hover:bg-gray-100/80 transition-all duration-200"
                    tabIndex={0}
                  >
                    <IconChevronDown className="h-4 w-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-80 max-w-[85%] bg-white shadow-xl flex flex-col">
            <div className="flex items-center justify-between px-4 h-14 border-b">
              <Logo />
              <button
                aria-label="Kapat"
                className="p-2 rounded-md hover:bg-gray-100"
                onClick={() => setMobileOpen(false)}
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>

            <div className="p-4 border-b">
              <SearchBar onAfterNavigate={() => setMobileOpen(false)} />
            </div>

            <nav className="p-2 overflow-y-auto">
              <ul className="grid gap-1">
                {nav.map((item) => (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      className="flex items-center justify-between px-3 py-2 rounded hover:bg-gray-50 uppercase tracking-wide font-semibold text-[13px]"
                      onClick={() => setMobileOpen(false)}
                    >
                      <span>{item.label}</span>
                      <IconChevronDown className="h-3.5 w-3.5 text-gray-500" />
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-4 grid gap-1 text-sm">
                <Link href="/favorites" className="px-3 py-2 rounded hover:bg-gray-50" onClick={() => setMobileOpen(false)}>
                  Favoriler
                </Link>
                <Link href={accountHref} className="px-3 py-2 rounded hover:bg-gray-50" onClick={() => setMobileOpen(false)}>
                  Hesabım
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    className="px-3 py-2 rounded hover:bg-gray-50 text-gray-800 font-medium"
                    onClick={() => setMobileOpen(false)}
                  >
                    Yönetim
                  </Link>
                )}
                <Link href="/cart" className="px-3 py-2 rounded hover:bg-gray-50" onClick={() => setMobileOpen(false)}>
                  Sepet
                </Link>
              </div>
            </nav>
          </div>
        </div>
      )}
    </header>
  </Suspense>
  );
}