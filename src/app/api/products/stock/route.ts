import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import type { NextAuthOptions } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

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

    // Support single update or bulk updates [{id, stock}]
    const updates: Array<{ id: number; stock: number }> = Array.isArray(body.updates)
      ? body.updates
      : [{ id: body.id, stock: body.stock }];

    // Validate
    for (const u of updates) {
      if (typeof u.id !== "number" || typeof u.stock !== "number" || !Number.isInteger(u.stock) || u.stock < 0) {
        return NextResponse.json({ error: "Stok değeri 0 veya daha büyük tam sayı olmalı." }, { status: 400 });
      }
    }

    const results: Array<{ id: number; stock: number }> = [];
    for (const u of updates) {
      const updated = await prisma.product.update({ where: { id: u.id }, data: { stock: u.stock } });
      results.push({ id: updated.id, stock: updated.stock });
    }

    return NextResponse.json({ ok: true, updates: results });
  } catch (err) {
    console.error("Stock update error", err);
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}
