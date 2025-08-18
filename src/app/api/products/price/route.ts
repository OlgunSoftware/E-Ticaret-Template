import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import type { NextAuthOptions } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

type UpdateItem = {
  id: number;
  price?: number;
  currency?: string;
  compare_at_price?: number | null;
  stock?: number;
};

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions as unknown as NextAuthOptions);
    const role = (session?.user as any)?.role ?? "customer";
    if (role !== "admin" && role !== "staff") {
      return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    if (!body || (typeof body.id !== "number" && !Array.isArray(body.updates))) {
      return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
    }

    const updates: UpdateItem[] = Array.isArray(body.updates)
      ? body.updates
      : [{ id: body.id, price: body.price, currency: body.currency, compare_at_price: body.compare_at_price, stock: body.stock }];

    const results: Array<{ id: number; price?: number; currency?: string; compare_at_price?: number | null; stock?: number }> = [];
    for (const u of updates) {
      if (typeof u.id !== "number") {
        return NextResponse.json({ error: "Geçersiz ürün ID" }, { status: 400 });
      }
      const data: any = {};
      if (typeof u.price === "number") {
        if (!(u.price >= 0)) return NextResponse.json({ error: "Fiyat 0 veya daha büyük olmalı" }, { status: 400 });
        data.price = u.price;
      }
      if (typeof u.compare_at_price === "number") {
        if (!(u.compare_at_price >= 0)) return NextResponse.json({ error: "Karşılaştırma fiyatı 0 veya daha büyük olmalı" }, { status: 400 });
        data.compare_at_price = u.compare_at_price;
      } else if (u.compare_at_price === null) {
        data.compare_at_price = null;
      }
      if (typeof u.currency === "string") {
        const c = u.currency.trim().toUpperCase();
        if (!/^[A-Z]{3}$/.test(c)) return NextResponse.json({ error: "Para birimi 3 harf olmalı (örn. TRY, USD)" }, { status: 400 });
        data.currency = c;
      }
      if (typeof u.stock === "number") {
        if (!Number.isInteger(u.stock) || u.stock < 0) return NextResponse.json({ error: "Stok 0 veya daha büyük tam sayı olmalı" }, { status: 400 });
        data.stock = u.stock;
      }
      if (Object.keys(data).length === 0) continue;
      const updated = await prisma.product.update({ where: { id: u.id }, data });
      results.push({ id: updated.id, price: Number(updated.price), currency: updated.currency, compare_at_price: updated.compare_at_price ? Number(updated.compare_at_price as any) : null, stock: updated.stock });
    }

    return NextResponse.json({ ok: true, updates: results });
  } catch (err) {
    console.error("Price update error", err);
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}
