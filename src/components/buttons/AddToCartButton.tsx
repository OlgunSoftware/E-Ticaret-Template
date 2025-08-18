"use client";
import { Product } from "@/types";
import { useCart } from "@/store/cart";

interface AddToCartButtonProps {
  product: Product;
  className?: string;
}

export function AddToCartButton({ product, className = "" }: AddToCartButtonProps) {
  const { add } = useCart();
  return (
    <button
      onClick={() => add({ product: { id: product.id, title: product.title, price: product.price, image: product.images[0] } })}
      className={`bg-black text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition-colors ${className}`}
    >
      Sepete Ekle
    </button>
  );
}
