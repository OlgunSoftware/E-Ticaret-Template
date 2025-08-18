import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim();
  if (!q) return NextResponse.json({ items: [] });

  const items = await prisma.product.findMany({
    where: {
      OR: [
        { title: { contains: q, mode: 'insensitive' } },
        { brand: { contains: q, mode: 'insensitive' } },
        { material: { contains: q, mode: 'insensitive' } },
        { description_md: { contains: q, mode: 'insensitive' } },
        { slug: { contains: q, mode: 'insensitive' } },
        { category: { name: { contains: q, mode: 'insensitive' } } as any },
        { tags: { some: { tag: { OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { slug: { contains: q, mode: 'insensitive' } }
        ] } } } as any },
      ],
      // Not restricting to status: 'active' to show broader results in search suggestions
    },
    take: 10,
    orderBy: { created_at: 'desc' },
    include: { images: { where: { is_primary: true }, take: 1 } }
  });

  const mapped = items.map((p: any) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    image: p.images?.[0]?.url || '/images/placeholder.svg',
    price: Number(p.price ?? 0),
    currency: (typeof p.currency === 'string' && p.currency) ? p.currency : (p.base_currency || 'TRY')
  }));

  return NextResponse.json({ items: mapped });
}
