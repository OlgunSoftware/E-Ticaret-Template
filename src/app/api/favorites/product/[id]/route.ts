import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import prisma from '@/lib/prisma';

type Params = { params: Promise<{ id: string }> };

// GET /api/favorites/product/:id -> check if product is favorited by current user
export async function GET(_req: Request, { params }: Params) {
  const session: any = await getServerSession(authOptions as any);
  const userId = session?.user?.id ? Number(session.user.id) : null;
  if (!userId) return NextResponse.json({ favorited: false }, { status: 200 });
  const { id } = await params;
  const productId = Number(id);
  if (!productId || Number.isNaN(productId)) return NextResponse.json({ favorited: false }, { status: 200 });
  const fav = await prisma.favorite.findUnique({ where: { user_id_product_id: { user_id: userId, product_id: productId } } });
  return NextResponse.json({ favorited: !!fav });
}

// DELETE /api/favorites/product/:id -> remove from favorites
export async function DELETE(_req: Request, { params }: Params) {
  const session: any = await getServerSession(authOptions as any);
  const userId = session?.user?.id ? Number(session.user.id) : null;
  if (!userId) return NextResponse.json({ error: 'Giriş gerekli' }, { status: 401 });
  const { id } = await params;
  const productId = Number(id);
  if (!productId || Number.isNaN(productId)) return NextResponse.json({ error: 'Geçersiz ürün' }, { status: 400 });
  await prisma.favorite.delete({ where: { user_id_product_id: { user_id: userId, product_id: productId } } }).catch(() => {});
  return NextResponse.json({ success: true });
}
