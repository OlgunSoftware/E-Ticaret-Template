import { Category, Product } from "@/types";

export const categories: Category[] = [
  {
    id: "cat-1",
    slug: "giyim",
    name: "Giyim",
  },
  {
    id: "cat-2",
    slug: "elektronik",
    name: "Elektronik",
  },
  {
    id: "cat-3",
    slug: "ev-yasam",
    name: "Ev & Yaşam",
  },
];

export const products: Product[] = [
  {
    id: "p-1",
    slug: "basic-tshirt",
    title: "Basic T‑Shirt",
    description: "%100 pamuk, günlük kullanım için ideal.",
    price: { value: 349.9, currency: "TRY" },
  images: ["/images/placeholder.svg"],
    categoryId: "cat-1",
    stock: 120,
    tags: ["tshirt", "giyim"],
  },
  {
    id: "p-2",
    slug: "kulaklik-bluetooth",
    title: "Bluetooth Kulaklık",
    description: "Gürültü engelleme ve uzun pil ömrü.",
    price: { value: 1899, currency: "TRY" },
  images: ["/images/placeholder.svg"],
    categoryId: "cat-2",
    stock: 44,
    tags: ["audio", "kulaklik"],
  },
  {
    id: "p-3",
    slug: "cam-kupa",
    title: "Cam Kupa",
    description: "Şık ve dayanıklı cam kupa.",
    price: { value: 129.9, currency: "TRY" },
  images: ["/images/placeholder.svg"],
    categoryId: "cat-3",
    stock: 200,
    tags: ["mutfak", "kupa"],
  },
];
