"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { Product } from "@/types";
import { formatPrice } from "@/lib/format";
import { AddToCartButton } from "@/components/buttons/AddToCartButton";
import { useCart } from "@/store/cart";

// Star Rating Component
function StarRating({ rating, reviewCount }: { rating: number; reviewCount: number }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => {
          const isFull = rating >= star;
          const isHalf = rating >= star - 0.5 && rating < star;
          return (
            <svg
              key={star}
              className={`w-3 h-3 ${isFull ? "text-yellow-400 fill-current" : isHalf ? "text-yellow-300" : "text-gray-300"}`}
              viewBox="0 0 20 20"
            >
              <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
              {isHalf && (
                <rect x="0" y="0" width="10" height="20" fill="#fde68a" />
              )}
            </svg>
          );
        })}
      </div>
      <span className="text-xs text-gray-500">({reviewCount})</span>
    </div>
  );
}

// Heart Icon for Favorites
function HeartIcon({ isFilled }: { isFilled: boolean }) {
  return (
    <svg
      className={`w-5 h-5 transition-colors ${
        isFilled ? "text-red-500 fill-current" : "text-gray-400 hover:text-red-500"
      }`}
      fill={isFilled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.5"
      viewBox="0 0 24 24"
    >
      <path d="M21 8.5c0-2.485-2.239-4.5-5-4.5-1.664 0-3.13.746-4 1.951C11.13 4.746 9.664 4 8 4 5.239 4 3 6.015 3 8.5c0 3.5 3 5.5 9 11.5 6-6 9-8 9-11.5z" />
    </svg>
  );
}

export function ProductCard({ product, initialFavorite, favoriteCaption, onFavoriteToggle }: { product: Product; initialFavorite?: boolean; favoriteCaption?: string; onFavoriteToggle?: (favorited: boolean) => void }) {
  const [isFavorite, setIsFavorite] = useState(!!initialFavorite);
  const [imageLoaded, setImageLoaded] = useState(false);
  const { add } = useCart();
  useEffect(() => {
    if (typeof initialFavorite === 'boolean') return;
    (async () => {
      try {
        const pid = Number(product.id);
        if (Number.isNaN(pid)) return;
        const res = await fetch(`/api/favorites/product/${pid}`, { credentials: 'include' });
        if (!res.ok) return;
        const data = await res.json();
        if (typeof data?.favorited === 'boolean') setIsFavorite(data.favorited);
      } catch {}
    })();
  }, [product.id, initialFavorite]);

  // Yıldız ortalaması ve yorum sayısı
  let rating = product.rating || 0;
  let reviewCount = product.reviewCount || 0;
  if (product.reviews && product.reviews.length > 0) {
    const sum = product.reviews.reduce((acc: number, r: any) => acc + (r.rating || 0), 0);
    rating = sum / product.reviews.length;
    reviewCount = product.reviews.length;
  }

  const handleFavoriteClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = !isFavorite;
    setIsFavorite(next); // optimistic
    try {
      const pid = Number(product.id);
      if (Number.isNaN(pid)) return;
      if (next) {
        const res = await fetch('/api/favorites', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ product_id: pid })
        });
        if (res.status === 401) {
          window.location.href = '/account';
          return;
        }
        if (!res.ok) throw new Error('Favori eklenemedi');
        if (onFavoriteToggle) onFavoriteToggle(true);
      } else {
        const res = await fetch(`/api/favorites/product/${pid}`, { method: 'DELETE', credentials: 'include' });
        if (res.status === 401) {
          window.location.href = '/account';
          return;
        }
        if (!res.ok) throw new Error('Favori kaldırılamadı');
        if (onFavoriteToggle) onFavoriteToggle(false);
      }
    } catch (err) {
      // revert on error
      setIsFavorite((v) => !v);
    }
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
  add({ product: { id: product.id, title: product.title, price: product.price, image: product.images && product.images[0] }, quantity: 1 });
  };

  return (
    <div className="group relative bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
      {/* Favorite Button */}
      <button
        onClick={handleFavoriteClick}
        className="absolute top-3 right-3 z-10 p-2 bg-white/90 backdrop-blur-sm rounded-full shadow-sm hover:shadow-md transition-all duration-200 hover:scale-110"
        aria-label={isFavorite ? "Remove from favorites" : "Add to favorites"}
      >
        <HeartIcon isFilled={isFavorite} />
      </button>
      {favoriteCaption && (
        <div className="absolute top-3 left-3 z-10 text-[11px] text-gray-700 bg-white/90 backdrop-blur-sm px-1.5 py-0.5 rounded shadow-sm">
          {favoriteCaption}
        </div>
      )}

      <Link href={`/products/${product.slug}`} className="block">
        {/* Product Image */}
        <div className="relative aspect-square w-full overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
          <img
            src={product.images && product.images[0] ? product.images[0] : "/images/placeholder.svg"}
            alt={product.title}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
          {/* Sale Badge */}
          {product.price.compare_at && product.price.compare_at > product.price.value && (
            <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-semibold px-2 py-1 rounded-full">
              -{Math.round(((product.price.compare_at - product.price.value) / product.price.compare_at) * 100)}%
            </div>
          )}
          {/* Quick Add Overlay */}
          <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="absolute bottom-4 left-4 right-4">
              <button
                onClick={handleAddToCart}
                className="w-full bg-white text-black font-semibold py-2 px-4 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
              >
                Sepete Ekle
              </button>
            </div>
          </div>
        </div>

        {/* Product Info */}
        <div className="p-4 space-y-3">
          {/* Rating */}
          <div className="flex items-center gap-2">
            <StarRating rating={rating} reviewCount={reviewCount} />
            <span className="text-xs text-gray-600">{rating.toFixed(1)}</span>
          </div>

          {/* Title */}
          <h3 className="font-semibold text-gray-900 line-clamp-2 group-hover:text-black transition-colors">
            {product.title}
          </h3>

          {/* Description */}
          {product.description && (
            <p className="text-sm text-gray-600 line-clamp-2">
              {product.description}
            </p>
          )}

          {/* Price */}
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-black">
              {formatPrice(product.price)}
            </span>
            {product.price.compare_at && product.price.compare_at > product.price.value && (
              <span className="text-sm text-gray-500 line-through">
                {formatPrice({ value: product.price.compare_at, currency: product.price.currency })}
              </span>
            )}
          </div>

          {/* Stock Status */}
          <div className="flex items-center gap-2 text-xs">
            <div className={`w-2 h-2 rounded-full ${
              (product.stock || 0) > 0 ? "bg-green-500" : "bg-red-500"
            }`} />
            <span className={
              (product.stock || 0) > 0 ? "text-green-600" : "text-red-600"
            }>
              {(product.stock || 0) > 0 ? "Stokta var" : "Stokta yok"}
            </span>
          </div>
        </div>
      </Link>

      {/* Mobile Add to Cart */}
      <div className="p-4 pt-0 sm:hidden">
        <AddToCartButton product={product} className="w-full" />
      </div>
    </div>
  )
}
