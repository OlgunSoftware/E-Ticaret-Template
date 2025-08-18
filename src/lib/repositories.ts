import prisma from './prisma';
import { Prisma } from '@prisma/client';
import type { Product, Price } from '@/types';

// Helper: map Prisma product (direct price fields)
function mapProduct(p: any): Product {
  const primaryImage = p.images?.[0]?.url;
  const rawCurrency = (p.currency || p.base_currency || 'TRY');
  const normCurrency = typeof rawCurrency === 'string' ? rawCurrency.toUpperCase() : 'TRY';
  const currency = /^[A-Z]{3}$/.test(normCurrency) ? normCurrency : 'TRY';
  const priceObj: Price = {
    value: Number(p.price ?? 0),
    currency,
    compare_at: p.compare_at_price ? Number(p.compare_at_price) : undefined
  };
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    description: p.description_md ?? undefined,
    images: primaryImage ? [primaryImage] : [],
    price: priceObj,
    categoryId: p.category_id ?? undefined,
    stock: typeof p.stock === 'number' ? p.stock : undefined,
    tags: p.tags?.map((t: any) => t.tag.slug) ?? [],
    rating: p.avg_rating ? Number(p.avg_rating) : undefined,
    reviewCount: p.review_count ?? undefined,
    reviews: p.reviews?.map((r: any) => ({
      id: r.id,
      rating: r.rating,
      title: r.title,
      body: r.body,
      created_at: r.created_at,
      user_id: r.user_id
    })) ?? []
  };
}

export async function listActiveProducts({ limit = 20, page = 1 }: { limit?: number; page?: number; }) {
  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    prisma.product.findMany({
      skip,
      take: limit,
      orderBy: { created_at: 'desc' },
      include: {
        images: { where: { is_primary: true }, take: 1 },
        tags: { include: { tag: true } },
        reviews: { where: { is_approved: true }, orderBy: { created_at: 'desc' } }
      }
    }),
    prisma.product.count({ where: { status: 'active' } })
  ]);
  return { items: items.map(mapProduct), total, page, pageSize: limit };
}

export async function listProducts({ categoryName, limit = 20, page = 1 }: { categoryName?: string; limit?: number; page?: number; }) {
  const skip = (page - 1) * limit;
  // Base where: active products only
  const where: Prisma.productWhereInput = { status: 'active' };

  if (categoryName) {
    // Filter by related category name (case-insensitive)
    where.category = { name: { equals: categoryName, mode: 'insensitive' } } as any;
  }

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { created_at: 'desc' },
      include: {
        images: { where: { is_primary: true }, take: 1 },
        tags: { include: { tag: true } },
        reviews: { where: { is_approved: true }, orderBy: { created_at: 'desc' } }
      }
    }),
    prisma.product.count({ where })
  ]);

  return { items: items.map(mapProduct), total, page, pageSize: limit };
}

export async function getProductBySlug(slug: string) {
  const p = await prisma.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { position: 'asc' } },
      tags: { include: { tag: true } },
      reviews: { where: { is_approved: true }, take: 5, orderBy: { created_at: 'desc' } }
    }
  });
  if (!p) return null;
  return mapProduct(p);
}

export async function searchProducts(q: string, { limit = 20, page = 1 }: { limit?: number; page?: number; }) {
  const skip = (page - 1) * limit;
  // Simple ILIKE search (title + brand + material). For production use full-text index.
  const where: Prisma.productWhereInput = q
    ? {
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { brand: { contains: q, mode: 'insensitive' } },
          { material: { contains: q, mode: 'insensitive' } }
        ]
      }
    : {};
  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { created_at: 'desc' },
      include: {
        images: { where: { is_primary: true }, take: 1 },
        tags: { include: { tag: true } }
      }
    }),
    prisma.product.count({ where })
  ]);
  return { items: items.map(mapProduct), total, page, pageSize: limit };
}

export async function listCategories() {
  return prisma.category.findMany({ orderBy: { name: 'asc' } });
}
// Variant / stok fonksiyonları ürün seviyesine taşındı; gerekirse yeniden eklenir.
