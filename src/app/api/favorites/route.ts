import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import prisma from '@/lib/prisma';

// GET /api/favorites -> return current user's favorite products (mapped to public Product shape)
export async function GET() {
  const session: any = await getServerSession(authOptions as any);
  const userId = session?.user?.id ? Number(session.user.id) : null;
  if (!userId) return NextResponse.json({ error: 'Giriş gerekli' }, { status: 401 });

  const items = await prisma.favorite.findMany({
    where: { user_id: userId },
    orderBy: { created_at: 'desc' },
    include: {
      product: {
        include: {
          images: { where: { is_primary: true }, take: 1 },
          tags: { include: { tag: true } },
          reviews: { where: { is_approved: true }, orderBy: { created_at: 'desc' }, take: 5 }
        }
      }
    }
  });

  const mapped = items.map((it) => {
    const p: any = it.product as any;
    const primaryImage = p.images?.[0]?.url;
    const rawCurrency = (p.currency || p.base_currency || 'TRY');
    const normCurrency = typeof rawCurrency === 'string' ? rawCurrency.toUpperCase() : 'TRY';
    const currency = /^[A-Z]{3}$/.test(normCurrency) ? normCurrency : 'TRY';
    return {
      id: p.id,
      slug: p.slug,
      title: p.title,
      description: p.description_md ?? undefined,
      images: primaryImage ? [primaryImage] : [],
      price: {
        value: Number(p.price ?? 0),
        currency,
        compare_at: p.compare_at_price ? Number(p.compare_at_price) : undefined
      },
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
  });

  return NextResponse.json({ items: mapped });
}

// POST /api/favorites -> { product_id: number }
export async function POST(req: Request) {
  const session: any = await getServerSession(authOptions as any);
  const userId = session?.user?.id ? Number(session.user.id) : null;
  if (!userId) return NextResponse.json({ error: 'Giriş gerekli' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const product_id = Number(body?.product_id);
  if (!product_id || Number.isNaN(product_id)) {
    return NextResponse.json({ error: 'Geçersiz ürün' }, { status: 400 });
  }

  // Ensure product exists
  const prod = await prisma.product.findUnique({ where: { id: product_id } });
  if (!prod) return NextResponse.json({ error: 'Ürün bulunamadı' }, { status: 404 });

  try {
    const fav = await prisma.favorite.upsert({
      where: { user_id_product_id: { user_id: userId, product_id } },
      create: { user_id: userId, product_id },
      update: {}
    });
    return NextResponse.json({ success: true, favorite: fav }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: 'Favori eklenemedi' }, { status: 500 });
  }
}
