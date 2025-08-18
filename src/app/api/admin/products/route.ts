import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import type { NextAuthOptions } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions as unknown as NextAuthOptions);
    const role = (session?.user as any)?.role ?? "customer";
    if (role !== "admin" && role !== "staff") {
      return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });
    }

  const products = await prisma.product.findMany({
      orderBy: { created_at: 'desc' },
      select: {
    id: true, title: true, slug: true, stock: true, price: true, currency: true,
    description_md: true,
        category_id: true,
        images: { where: { is_primary: true }, take: 1, select: { id: true, url: true } }
      }
    });
    return NextResponse.json(products);
  } catch (err) {
    console.error("Admin products list error", err);
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function PATCH(req: Request) {
  try {
    const session = await getServerSession(authOptions as unknown as NextAuthOptions);
    const role = (session?.user as any)?.role ?? "customer";
    if (role !== "admin" && role !== "staff") {
      return NextResponse.json({ error: "Yetkisiz" }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    const id = Number(body?.id);
    const image_url = typeof body?.image_url === 'string' ? body.image_url.trim() : undefined;
    const category_id = body?.category_id === null ? null : (Number.isInteger(body?.category_id) ? Number(body.category_id) : undefined);
    const description_md = typeof body?.description_md === 'string' ? body.description_md : undefined;
    if (!Number.isInteger(id)) return NextResponse.json({ error: 'Geçersiz ürün' }, { status: 400 });

    const updated = await prisma.$transaction(async (tx) => {
      // Update category if provided
      if (category_id !== undefined) {
        await tx.product.update({ where: { id }, data: { category_id: category_id ?? null } });
      }
      // Update description if provided
      if (description_md !== undefined) {
        await tx.product.update({ where: { id }, data: { description_md } });
      }
      // Update primary image if provided
      if (typeof image_url === 'string') {
        const primary = await tx.product_image.findFirst({ where: { product_id: id, is_primary: true }, select: { id: true } });
        if (primary) {
          await tx.product_image.update({ where: { id: primary.id }, data: { url: image_url } });
        } else {
          await tx.product_image.create({ data: { product_id: id, url: image_url, is_primary: true, position: 0 } });
        }
      }
      return tx.product.findUnique({ where: { id }, select: { id: true } });
    });
    return NextResponse.json({ ok: true, id: updated?.id });
  } catch (err) {
    console.error('Admin product update error', err);
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 });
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
    if (!body) return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });

    const title = String(body.title || '').trim();
    const slugInput = String(body.slug || '').trim();
    const price = Number(body.price);
    const currency = String((body.currency || 'TRY')).trim().toUpperCase();
    const stock = Number.isInteger(body.stock) ? Number(body.stock) : 0;
  const description_md = typeof body.description_md === 'string' ? body.description_md : null;
  const image_url = typeof body.image_url === 'string' ? body.image_url.trim() : '';
    const category_id = typeof body.category_id === 'number' ? body.category_id : null;

    if (!title) return NextResponse.json({ error: "Başlık gerekli" }, { status: 400 });
    if (!Number.isFinite(price) || price < 0) return NextResponse.json({ error: "Fiyat 0 veya daha büyük olmalı" }, { status: 400 });
    if (!/^[A-Z]{3}$/.test(currency)) return NextResponse.json({ error: "Para birimi 3 harf olmalı" }, { status: 400 });
    if (stock < 0 || !Number.isInteger(stock)) return NextResponse.json({ error: "Stok 0 veya daha büyük tam sayı olmalı" }, { status: 400 });

    // basit slugify: TR karakterleri dönüştür, alfasayısal ve tire bırak, tek tireye indir
    const slugify = (s: string) => {
      const map: Record<string, string> = { ç: 'c', Ç: 'c', ğ: 'g', Ğ: 'g', ı: 'i', İ: 'i', ö: 'o', Ö: 'o', ş: 's', Ş: 's', ü: 'u', Ü: 'u' };
      const replaced = s.replace(/[çÇğĞıİöÖşŞüÜ]/g, ch => map[ch] || ch);
      return replaced
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-');
    };

    const baseSlug = slugInput || slugify(title);
    if (!baseSlug) return NextResponse.json({ error: 'Slug üretilemedi' }, { status: 400 });

    const created = await prisma.$transaction(async (tx) => {
      // benzersiz slug üret
      let finalSlug = baseSlug;
      let attempt = 1;
      // hepsi doluysa -2, -3 ... dene
      // 100 deneme sınırı (teoride çok düşük ihtimal)
      while (attempt <= 100) {
        const exists = await tx.product.findFirst({ where: { slug: finalSlug }, select: { id: true } });
        if (!exists) break;
        attempt++;
        finalSlug = `${baseSlug}-${attempt}`;
      }

      const p = await tx.product.create({
        data: {
          title,
          slug: finalSlug,
          price,
          currency,
          stock,
          base_currency: currency,
          status: 'active' as any,
          description_md: description_md || undefined,
          category_id: category_id || undefined,
        }
      });
      if (image_url) {
        await tx.product_image.create({
          data: {
            product_id: p.id,
            url: image_url,
            alt: title,
            position: 0,
            is_primary: true,
          }
        });
      }
      return p;
    });
    return NextResponse.json({ id: created.id }, { status: 201 });
  } catch (err: any) {
    const msg = String(err?.message || err);
    if (/unique/i.test(msg) && /slug/i.test(msg)) {
      return NextResponse.json({ error: 'Slug benzersiz olmalı' }, { status: 409 });
    }
    console.error('Admin create product error', err);
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const session = await getServerSession(authOptions as unknown as NextAuthOptions);
    const role = (session?.user as any)?.role ?? 'customer';
    if (role !== 'admin' && role !== 'staff') {
      return NextResponse.json({ error: 'Yetkisiz' }, { status: 403 });
    }

    const body = await req.json().catch(() => null);
    const id = body && Number.isInteger(body.id) ? Number(body.id) : NaN;
    const hard = !!(body && body.hard);
    if (!Number.isInteger(id)) {
      return NextResponse.json({ error: 'Geçersiz ürün id' }, { status: 400 });
    }

    if (hard) {
      await prisma.product.delete({ where: { id } });
      return NextResponse.json({ ok: true, deleted: true });
    }

    // Soft delete: archived + stock 0
    await prisma.product.update({ where: { id }, data: { status: 'archived' as any, stock: 0 } });
    return NextResponse.json({ ok: true, archived: true });
  } catch (err) {
    console.error('Admin delete product error', err);
    return NextResponse.json({ error: 'Sunucu hatası' }, { status: 500 });
  }
}
