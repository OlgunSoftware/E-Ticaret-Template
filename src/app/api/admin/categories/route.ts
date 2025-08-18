import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import type { NextAuthOptions } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET() {
  try {
    const session = await getServerSession(authOptions as unknown as NextAuthOptions);
    const role = (session?.user as any)?.role ?? "customer";
    if (role !== "admin" && role !== "staff") {
      return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });
    }
    const categories = await prisma.category.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true } });
    return NextResponse.json(categories);
  } catch (err) {
    console.error("Admin categories list error", err);
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions as unknown as NextAuthOptions);
    const role = (session?.user as any)?.role ?? "customer";
    if (role !== "admin" && role !== "staff") {
      return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    const name = (body?.name ?? '').toString().trim();
    if (!name) return NextResponse.json({ error: 'Kategori adı gerekli' }, { status: 400 });

    const exists = await prisma.category.findFirst({ where: { name: { equals: name, mode: 'insensitive' } }, select: { id: true } });
    if (exists) return NextResponse.json({ error: 'Bu isimde bir kategori mevcut' }, { status: 409 });

    const cat = await prisma.category.create({ data: { name } });
    return NextResponse.json({ id: cat.id, name: cat.name }, { status: 201 });
  } catch (err) {
    console.error('Admin category create error', err);
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions as unknown as NextAuthOptions);
    const role = (session?.user as any)?.role ?? "customer";
    if (role !== "admin" && role !== "staff") {
      return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    const id = Number(body?.id);
    const name = (body?.name ?? '').toString().trim();
    if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ error: 'Geçersiz kategori' }, { status: 400 });
    if (!name) return NextResponse.json({ error: 'Kategori adı gerekli' }, { status: 400 });

    const exists = await prisma.category.findFirst({ where: { id: { not: id }, name: { equals: name, mode: 'insensitive' } }, select: { id: true } });
    if (exists) return NextResponse.json({ error: 'Bu isimde bir kategori mevcut' }, { status: 409 });

    const updated = await prisma.category.update({ where: { id }, data: { name } });
    return NextResponse.json({ id: updated.id, name: updated.name });
  } catch (err) {
    console.error('Admin category update error', err);
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 });
  }
}
