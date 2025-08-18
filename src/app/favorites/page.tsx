"use client";
import { useEffect, useState } from 'react';
import { ProductCard } from '@/components/ProductCard';

export default function FavoritesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch('/api/favorites', { credentials: 'include' });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data?.error || 'Favoriler yüklenemedi');
        }
        const data = await res.json();
        if (!mounted) return;
        setItems(data.items || []);
      } catch (e: any) {
        if (!mounted) return;
        setError(e.message || 'Hata');
      } finally {
        if (!mounted) return;
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-end justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">Favorilerim</h1>
          <p className="text-sm text-gray-600">{items.length} ürün</p>
        </div>
      </div>
      {loading ? (
        <div>Yükleniyor...</div>
      ) : error ? (
        <div className="text-red-600">{error}</div>
      ) : items.length === 0 ? (
        <div className="text-gray-600">Favorinizde ürün yok.</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((p) => (
            <div key={p.id} className="relative">
              <ProductCard
                product={p}
                initialFavorite={true}
                onFavoriteToggle={(favorited) => {
                  if (!favorited) setItems((prev) => prev.filter((x) => x.id !== p.id));
                }}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
