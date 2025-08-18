"use client";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { AddToCartInput, CartItem, CartState } from "@/types";

const STORAGE_KEY = "dncharme.cart";

type CartContextType = {
  state: CartState;
  add: (input: AddToCartInput) => void;
  remove: (productId: string) => void;
  clear: () => void;
  setQty: (productId: string, quantity: number) => void;
  total: number;
};

const CartContext = createContext<CartContextType | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<CartState>({ items: [] });

  // hydrate from localStorage
  useEffect(() => {
    try {
      const raw = globalThis?.localStorage?.getItem(STORAGE_KEY);
      if (raw) setState(JSON.parse(raw));
    } catch {}
  }, []);

  // persist
  useEffect(() => {
    try {
      globalThis?.localStorage?.setItem(STORAGE_KEY, JSON.stringify(state));
      console.log("[Cart] localStorage güncellendi:", state);
    } catch {}
  }, [state]);

  const add = ({ product, quantity = 1 }: AddToCartInput) => {
    setState((prev) => {
      const idx = prev.items.findIndex((i) => i.productId === product.id);
      const currentQty = idx >= 0 ? prev.items[idx].quantity : 0;
  // Stok kontrolü AddToCartButton'da yapılmalı, burada sadece ekleme yapılır
      let newItems;
      if (idx >= 0) {
        newItems = [...prev.items];
        newItems[idx] = { ...newItems[idx], quantity: newItems[idx].quantity + quantity };
      } else {
        const item: CartItem = {
          productId: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
          quantity,
        };
        newItems = [...prev.items, item];
      }
      console.log("[Cart] Sepete eklenen ürünler:", newItems);
      return { items: newItems };
    });
  };

  const remove = (productId: string) => {
    setState((prev) => ({ items: prev.items.filter((i) => i.productId !== productId) }));
  };

  const setQty = (productId: string, quantity: number) => {
    setState((prev) => ({
      items: prev.items
        .map((i) => (i.productId === productId ? { ...i, quantity } : i))
        .filter((i) => i.quantity > 0),
    }));
  };

  const clear = () => setState({ items: [] });

  const total = useMemo(
    () => state.items.reduce((sum, i) => sum + i.price.value * i.quantity, 0),
    [state.items]
  );

  const value: CartContextType = { state, add, remove, clear, setQty, total };
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
};
