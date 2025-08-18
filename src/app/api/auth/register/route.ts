import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { first_name, last_name, email: rawEmail, password } = body;
    const email = typeof rawEmail === 'string' ? rawEmail.trim().toLowerCase() : rawEmail;
    if (!email || !password || !first_name || !last_name) {
      return NextResponse.json({ error: 'Eksik alan' }, { status: 400 });
    }
    // Prevent duplicate via quick check
    const existing = await prisma.app_user.findUnique({ where: { email } });
    if (existing) return NextResponse.json({ error: 'E-posta zaten kayıtlı' }, { status: 400 });

    const hash = await bcrypt.hash(password, 10);
    try {
      const user = await prisma.app_user.create({
        data: {
          email,
          password_hash: hash,
          first_name,
          last_name,
        },
        select: { id: true, email: true, first_name: true, last_name: true },
      });
      return NextResponse.json(user, { status: 201 });
    } catch (err: any) {
      // Handle unique constraint race condition (Prisma P2002)
      if (err?.code === 'P2002') {
        return NextResponse.json({ error: 'E-posta zaten kayıtlı' }, { status: 400 });
      }
      throw err;
    }
  } catch (err) {
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 });
  }
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const revalidate = 0;
