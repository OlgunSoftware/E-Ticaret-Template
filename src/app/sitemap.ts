import type { MetadataRoute } from 'next';
import { listActiveProducts, listCategories } from '@/lib/repositories';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXTAUTH_URL || 'http://localhost:3000';
  const urls: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: 'daily', priority: 1 },
    { url: `${base}/products`, changeFrequency: 'daily', priority: 0.8 },
  ];

  try {
    const cats = await listCategories();
    for (const c of cats) {
      const enc = encodeURIComponent(String(c.name));
      urls.push({ url: `${base}/products?category=${enc}`, changeFrequency: 'weekly', priority: 0.6 });
    }
  } catch {}

  try {
    const { items } = await listActiveProducts({ limit: 2000, page: 1 });
    for (const p of items) {
      urls.push({ url: `${base}/products/${p.slug}`, changeFrequency: 'weekly', priority: 0.7 });
    }
  } catch {}

  return urls;
}
