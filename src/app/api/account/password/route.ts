import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(req: Request) {
  const session: any = await getServerSession(authOptions as any);
  const userId = session?.user?.id ? Number(session.user.id) : null;
  if (!userId) return NextResponse.json({ error: 'Giriş gerekli' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const { current_password, new_password } = body || {};

  if (!current_password || !new_password) {
    return NextResponse.json({ error: 'Eksik bilgi' }, { status: 400 });
  }
  if (typeof new_password !== 'string' || new_password.length < 6) {
    return NextResponse.json({ error: 'Yeni parola en az 6 karakter olmalı' }, { status: 400 });
  }

  const user = await prisma.app_user.findUnique({ where: { id: userId } });
  if (!user || !user.password_hash) return NextResponse.json({ error: 'Kullanıcı bulunamadı' }, { status: 404 });

  const ok = await bcrypt.compare(current_password, user.password_hash);
  if (!ok) return NextResponse.json({ error: 'Mevcut parola hatalı' }, { status: 400 });

  const newHash = await bcrypt.hash(new_password, 10);
  await prisma.app_user.update({ where: { id: userId }, data: { password_hash: newHash } });

  return NextResponse.json({ success: true });
}

// Ensure this route only runs on the server at runtime and is never statically evaluated
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const revalidate = 0;
