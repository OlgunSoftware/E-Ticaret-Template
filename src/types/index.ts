export type Currency = "TRY" | "USD" | "EUR";

export interface Price {
  value: number;
  currency: string;
  compare_at?: number; // İndirim öncesi fiyat (opsiyonel)
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description?: string;
}

export interface Product {
  id: any; // numeric in DB; allow any to avoid casting across client
  title: string;
  slug: string;
  description?: string;
  images: string[];
  price: Price;
  categoryId?: string;     // Kategori ID'si
  stock?: number;          // Stok miktarı
  tags?: string[];         // Etiketler
  rating?: number;         // Ortalama puan (0-5)
  reviewCount?: number;    // Yorum sayısı
  reviews?: Array<{
    id: number;
    rating: number;
    title?: string;
    body?: string;
    created_at: string;
    user_id?: number;
  }>;
}

export interface CartItem {
  productId: string;
  title: string;
  price: Price;
  image?: string;
  quantity: number;
}

export interface CartState {
  items: CartItem[];
}

export type AddToCartInput = {
  product: Pick<Product, "id" | "title" | "price"> & { image?: string };
  quantity?: number;
};
