import { ProductCard } from '@/components/ProductCard';
import { listActiveProducts } from '@/lib/repositories';
import { products as mockProducts } from '@/data/mock';

export const revalidate = 60; // ISR: 1 dk

export default async function Home() {
  let dbProducts: any[] = [];
  try {
    const { items } = await listActiveProducts({ limit: 1000, page: 1 }); // tüm ürünler (makul üst limit)
    dbProducts = items;
  } catch (e) {
    // DB erişimi başarısızsa mock'a düş
    dbProducts = mockProducts;
  }

  const items = dbProducts.length ? dbProducts : mockProducts;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
      <section className="mb-8">
        <h1 className="text-2xl font-semibold">Öne Çıkan Ürünler</h1>
        <p className="text-sm text-gray-600">Hemen keşfetmeye başla.</p>
      </section>
      <section>
        {items.length === 0 ? (
          <div className="text-sm text-gray-500">Henüz ürün bulunmuyor.</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {items.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
