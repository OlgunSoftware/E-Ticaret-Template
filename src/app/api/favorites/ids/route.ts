import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import prisma from '@/lib/prisma';

// GET /api/favorites/ids -> { ids: number[] }
export async function GET() {
  const session: any = await getServerSession(authOptions as any);
  const userId = session?.user?.id ? Number(session.user.id) : null;
  if (!userId) return NextResponse.json({ ids: [] });
  const list = await prisma.favorite.findMany({ where: { user_id: userId }, select: { product_id: true } });
  return NextResponse.json({ ids: list.map((x) => x.product_id) });
}
