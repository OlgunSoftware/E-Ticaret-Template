import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

export async function GET() {
  const session: any = await getServerSession(authOptions as any);
  const userId = session?.user?.id ? Number(session.user.id) : null;
  if (!userId) return NextResponse.json({ error: 'Giriş gerekli' }, { status: 401 });

  const addresses = await prisma.address.findMany({
    where: { user_id: userId },
    orderBy: [{ is_default: 'desc' }, { created_at: 'desc' }]
  });
  return NextResponse.json(addresses);
}

export async function POST(req: Request) {
  const session: any = await getServerSession(authOptions as any);
  const userId = session?.user?.id ? Number(session.user.id) : null;
  if (!userId) return NextResponse.json({ error: 'Giriş gerekli' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { label, street, city, state, postal_code, country, phone, is_default } = body || {};
  if (!street || !city || !country) {
    return NextResponse.json({ error: 'Zorunlu alanlar eksik' }, { status: 400 });
  }

  const data: any = { user_id: userId, label: label || null, street, city, state: state || null, postal_code: postal_code || null, country, phone: phone || null };

  if (is_default) {
    // Transaction: unset other defaults, set this one default
    const result = await prisma.$transaction(async (tx) => {
      await tx.address.updateMany({ where: { user_id: userId, is_default: true }, data: { is_default: false } });
      const created = await tx.address.create({ data: { ...data, is_default: true } });
      return created;
    });
    return NextResponse.json(result, { status: 201 });
  }

  const created = await prisma.address.create({ data });
  return NextResponse.json(created, { status: 201 });
}
