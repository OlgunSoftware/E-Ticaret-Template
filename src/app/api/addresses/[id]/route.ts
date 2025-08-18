import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

type Params = { params: { id: string } };

export async function PUT(req: Request, { params }: Params) {
  const session: any = await getServerSession(authOptions as any);
  const userId = session?.user?.id ? Number(session.user.id) : null;
  if (!userId) return NextResponse.json({ error: 'Giriş gerekli' }, { status: 401 });

  const id = Number(params.id);
  const body = await req.json().catch(() => ({}));
  const { label, street, city, state, postal_code, country, phone, is_default } = body || {};

  const address = await prisma.address.findFirst({ where: { id, user_id: userId } });
  if (!address) return NextResponse.json({ error: 'Adres bulunamadı' }, { status: 404 });

  const data: any = { label, street, city, state, postal_code, country, phone };

  if (is_default === true) {
    const updated = await prisma.$transaction(async (tx) => {
      await tx.address.updateMany({ where: { user_id: userId, is_default: true }, data: { is_default: false } });
      return tx.address.update({ where: { id }, data: { ...data, is_default: true } });
    });
    return NextResponse.json(updated);
  }

  const updated = await prisma.address.update({ where: { id }, data });
  return NextResponse.json(updated);
}

export async function DELETE(_req: Request, { params }: Params) {
  const session: any = await getServerSession(authOptions as any);
  const userId = session?.user?.id ? Number(session.user.id) : null;
  if (!userId) return NextResponse.json({ error: 'Giriş gerekli' }, { status: 401 });

  const id = Number(params.id);
  const address = await prisma.address.findFirst({ where: { id, user_id: userId } });
  if (!address) return NextResponse.json({ error: 'Adres bulunamadı' }, { status: 404 });

  await prisma.address.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
