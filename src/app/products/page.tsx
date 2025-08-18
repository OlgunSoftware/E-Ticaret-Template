"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [favIds, setFavIds] = useState<number[] | null>(null);

  const searchParams = useSearchParams();
  const qs = searchParams ? `?${searchParams.toString()}` : '';

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const url = `/api/products${qs}`;
        const [res, favRes] = await Promise.all([
          fetch(url),
          fetch('/api/favorites/ids', { credentials: 'include' })
        ]);
        const data = await res.json();
        let fav: number[] | null = null;
        if (favRes.ok) {
          const favData = await favRes.json();
          fav = Array.isArray(favData?.ids) ? favData.ids : [];
        }
        if (!mounted) return;
        setProducts(data.items || []);
        setFavIds(fav);
      } catch (err) {
        if (!mounted) return;
        setProducts([]);
        setFavIds(null);
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [qs]);

  return (
    <Suspense fallback={null}>
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Tüm Ürünler</h1>
          <p className="text-sm text-gray-600">{products.length} sonuç</p>
        </div>
      </div>
      {loading ? (
        <div>Yükleniyor...</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} initialFavorite={!!favIds?.includes(Number(p.id))} />
          ))}
        </div>
      )}
    </div>
  </Suspense>
  );
}
