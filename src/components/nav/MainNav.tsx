"use client";
import Link from "next/link";
import { useState } from "react";

type MenuItem = {
  label: string;
  href?: string;
  children?: { label: string; href: string }[];
};

const MENU: MenuItem[] = [
  { label: "KAMPANYALAR", href: "/products" },
  { label: "Yeni & Öne Çıkanlar", href: "/products" },
  {
    label: "Kategoriler",
    children: [
      { label: "Bileklikler", href: "/products" },
      { label: "Yüzükler", href: "/products" },
      { label: "Kolyeler", href: "/products" },
      { label: "Küpeler", href: "/products" },
    ],
  },
  { label: "Hediyeler", href: "/products" },
  { label: "Koleksiyonlar", href: "/products" },
];

export default function MainNav() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <nav className="hidden md:block border-t">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <ul className="flex items-center gap-6 h-12">
          {MENU.map((item) => (
            <li key={item.label} className="relative">
              <div
                className="flex items-center gap-1 text-sm text-gray-700 hover:text-black cursor-pointer select-none"
                onMouseEnter={() => setOpen(item.label)}
                onMouseLeave={() => setOpen((prev) => (prev === item.label ? null : prev))}
              >
                {item.href ? (
                  <Link href={item.href}>{item.label}</Link>
                ) : (
                  <span>{item.label}</span>
                )}
                {item.children && (
                  <span className="text-gray-400">▾</span>
                )}
              </div>
              {item.children && open === item.label && (
                <div className="absolute left-0 top-full w-[640px] bg-white border rounded-md shadow-sm p-4 grid grid-cols-2 gap-4">
                  {item.children.map((c) => (
                    <Link key={c.label} href={c.href} className="text-sm text-gray-700 hover:text-black">
                      {c.label}
                    </Link>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
