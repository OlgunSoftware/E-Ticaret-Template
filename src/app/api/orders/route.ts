import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import type { NextAuthOptions, Session } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/prisma';

type OrderItemInput = { product_id: number; quantity: number };

export async function POST(req: Request) {
  const session = (await getServerSession(authOptions as unknown as NextAuthOptions)) as Session | null;
  const userId = session?.user && 'id' in session.user ? Number((session.user as any).id) : null;
  if (!userId) return NextResponse.json({ error: 'Giriş gerekli' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const shipping_address_id = Number(body?.shipping_address_id);
  const payment_method = (body?.payment_method ?? 'card') as 'card' | 'cod';
  const items = Array.isArray(body?.items) ? (body.items as OrderItemInput[]) : [];
  const pre_info_accepted = Boolean(body?.pre_info_accepted);
  const distance_sales_accepted = Boolean(body?.distance_sales_accepted);
  const shipping_carrier = typeof body?.shipping_carrier === 'string' ? (body?.shipping_carrier as string) : null;
  const shipping_fee = Number.isFinite(Number(body?.shipping_fee)) ? Number(body?.shipping_fee) : 0;

  if (!shipping_address_id) return NextResponse.json({ error: 'Adres gerekli' }, { status: 400 });
  if (!items.length) return NextResponse.json({ error: 'Sepet boş' }, { status: 400 });
  if (!pre_info_accepted) return NextResponse.json({ error: 'Ön bilgilendirme onayı gerekli' }, { status: 400 });
  if (!distance_sales_accepted) return NextResponse.json({ error: 'Mesafeli satış onayı gerekli' }, { status: 400 });

  // Verify address belongs to user
  const address = await prisma.address.findFirst({ where: { id: shipping_address_id, user_id: userId } });
  if (!address) return NextResponse.json({ error: 'Adres bulunamadı' }, { status: 404 });

  // Normalize item map and fetch products
  const byId = new Map<number, number>();
  for (const it of items) {
    const pid = Number(it.product_id);
    const qty = Number(it.quantity);
    if (!pid || Number.isNaN(pid) || !qty || qty < 1) continue;
    byId.set(pid, (byId.get(pid) ?? 0) + qty);
  }
  const ids = [...byId.keys()];
  if (!ids.length) return NextResponse.json({ error: 'Geçersiz ürünler' }, { status: 400 });

  const products = await prisma.product.findMany({ where: { id: { in: ids } } });
  if (products.length !== ids.length) return NextResponse.json({ error: 'Bazı ürünler bulunamadı' }, { status: 400 });

  // Ensure currency consistent and stock sufficient
  const currency = (products[0].currency ?? products[0].base_currency ?? 'TRY') as string;
  for (const p of products) {
    if ((p.currency ?? p.base_currency ?? 'TRY') !== currency) {
      return NextResponse.json({ error: 'Para birimi uyumsuz' }, { status: 400 });
    }
    const need = byId.get(p.id)!;
    if ((p.stock ?? 0) < need) {
      return NextResponse.json({ error: `Stok yetersiz: ${p.title}` }, { status: 400 });
    }
  }

  const items_total = products.reduce((sum, p) => sum + Number(p.price) * (byId.get(p.id) ?? 0), 0);
  const total_amount = items_total + (shipping_fee || 0);
  const status = payment_method === 'card' ? 'paid' : 'pending';

  try {
    let assignedNo: string | undefined;
    const created = await prisma.$transaction(async (tx) => {
      // assign unique 6–7 digit order number via raw SQL update with retry on unique violation
      async function assignOrderNumber(orderId: number): Promise<string | undefined> {
        // Check column existence first to avoid aborting the transaction
        const colExistsRows = (await tx.$queryRawUnsafe(
          "select 1 as exists from information_schema.columns where table_schema = current_schema() and table_name = 'order' and column_name = 'order_number' limit 1"
        )) as any[];
        const hasColumn = Array.isArray(colExistsRows) && colExistsRows.length > 0;
        if (!hasColumn) return undefined;
        for (let attempt = 0; attempt < 8; attempt++) {
          const n = (Math.random() < 0.5
            ? Math.floor(100000 + Math.random() * 900000) // 6 digit
            : Math.floor(1000000 + Math.random() * 9000000) // 7 digit
          ).toString();
          try {
            await tx.$executeRawUnsafe('UPDATE "order" SET order_number = $1 WHERE id = $2', n, orderId);
            return n;
          } catch (err: any) {
            const msg = String(err?.message || err);
            // Unique violation in Postgres
            if (msg.includes('23505') || msg.includes('unique') || msg.includes('already exists')) {
              continue; // try another number
            }
            // Unknown error, rethrow
            throw err;
          }
        }
        // Fallback number
        try {
          const fallback = `${Date.now()}`.slice(-7);
          await tx.$executeRawUnsafe('UPDATE "order" SET order_number = $1 WHERE id = $2', fallback, orderId);
          return fallback;
        } catch {
          return undefined;
        }
      }
    const order = (await tx.order.create({
        data: {
          user_id: userId,
          shipping_address_id,
      total_amount,
          currency,
          status: status as any,
        }
    })) as any;

  assignedNo = await assignOrderNumber(order.id);
      // persist shipping_carrier if column exists and provided
      if (shipping_carrier) {
        const colExistsRows = (await tx.$queryRawUnsafe(
          "select 1 as exists from information_schema.columns where table_schema = current_schema() and table_name = 'order' and column_name = 'shipping_carrier' limit 1"
        )) as any[];
        const hasCol = Array.isArray(colExistsRows) && colExistsRows.length > 0;
        if (hasCol) {
          await tx.$executeRawUnsafe('UPDATE "order" SET shipping_carrier = $1 WHERE id = $2', shipping_carrier, order.id);
        }
      }

      for (const p of products) {
        const qty = byId.get(p.id)!;
        await tx.order_item.create({
          data: {
            order_id: order.id,
            product_id: p.id,
            quantity: qty,
            unit_price: Number(p.price),
            total_price: Number(p.price) * qty,
          }
        });
        await tx.product.update({ where: { id: p.id }, data: { stock: (p.stock ?? 0) - qty } });
      }

      return order;
    });

  return NextResponse.json({ order_id: (created as any).id, order_number: assignedNo ?? undefined }, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: 'Sipariş oluşturulamadı' }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = (await getServerSession(authOptions as unknown as NextAuthOptions)) as Session | null;
  const userId = session?.user && 'id' in session.user ? Number((session.user as any).id) : null;
  const role = session?.user && 'role' in (session.user as any) ? (session?.user as any).role : 'customer';
  if (!userId) return NextResponse.json({ error: 'Giriş gerekli' }, { status: 401 });
  if (role !== 'admin' && role !== 'staff') return NextResponse.json({ error: 'Yetki yok' }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const id = Number(body?.id);
  if (!id) return NextResponse.json({ error: 'Geçersiz id' }, { status: 400 });
  // Update status via Prisma (known field)
  if (typeof body?.status === 'string') {
    try {
      await prisma.order.update({ where: { id }, data: { status: body.status as any } });
    } catch {
      return NextResponse.json({ error: 'Durum güncellenemedi' }, { status: 500 });
    }
  }

  // Update shipping fields via raw SQL if columns exist
  try {
    const colInfo = (await prisma.$queryRawUnsafe(
      "select column_name from information_schema.columns where table_schema = current_schema() and table_name = 'order' and column_name in ('shipping_carrier','shipping_tracking_number','shipped_at','delivered_at')"
    )) as any[];
    const allowed = new Set(colInfo.map(r => r.column_name));
    const sets: string[] = [];
    const params: any[] = [];
    let idx = 1;
    if (typeof body?.shipping_carrier === 'string' && allowed.has('shipping_carrier')) { sets.push(`shipping_carrier = $${idx++}`); params.push(body.shipping_carrier); }
    if (typeof body?.shipping_tracking_number === 'string' && allowed.has('shipping_tracking_number')) { sets.push(`shipping_tracking_number = $${idx++}`); params.push(body.shipping_tracking_number); }
    if (body?.shipped === true && allowed.has('shipped_at')) { sets.push(`shipped_at = now()`); }
    if (body?.delivered === true && allowed.has('delivered_at')) { sets.push(`delivered_at = now()`); }
    if (sets.length) {
      params.push(id);
      await prisma.$executeRawUnsafe(`UPDATE "order" SET ${sets.join(', ')} WHERE id = $${idx}` , ...params);
    }
  } catch {
    return NextResponse.json({ error: 'Kargo bilgileri güncellenemedi' }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get('status') || 'active';

  const session = (await getServerSession(authOptions as unknown as NextAuthOptions)) as Session | null;
  const userId = session?.user && 'id' in session.user ? Number((session.user as any).id) : null;
  const role = session?.user && 'role' in (session.user as any) ? (session?.user as any).role : 'customer';
  if (!userId) return NextResponse.json({ error: 'Giriş gerekli' }, { status: 401 });

  const activeStatuses = ['pending', 'paid', 'processing', 'shipped'] as const;
  const where: any = {};
  if (scope === 'all' && (role === 'admin' || role === 'staff')) {
    // list all orders (no additional filter)
  } else {
    where.user_id = userId;
    if (scope === 'active') where.status = { in: activeStatuses as any };
  }

  const orders = await prisma.order.findMany({
    where,
    orderBy: { created_at: 'desc' },
    include: {
      items: { include: { product: { select: { title: true } } } },
      user: { select: { id: true, email: true, first_name: true, last_name: true } },
      shipping_address: true,
    },
  });

  // Try to include shipping fields if the columns exist
  let shippingById: Record<number, { carrier?: string; tracking?: string; shipped_at?: string | null; delivered_at?: string | null }> = {};
  try {
    const colRows = (await prisma.$queryRawUnsafe(
      "select 1 as exists from information_schema.columns where table_schema = current_schema() and table_name = 'order' and column_name in ('shipping_carrier','shipping_tracking_number','shipped_at','delivered_at') limit 1"
    )) as any[];
    if (Array.isArray(colRows) && colRows.length > 0 && orders.length) {
      const ids = orders.map((o: any) => o.id);
      const rows = (await prisma.$queryRawUnsafe(
        `select id, shipping_carrier, shipping_tracking_number, shipped_at, delivered_at from "order" where id = any($1::int[])`,
        ids
      )) as any[];
      for (const r of rows) {
        shippingById[r.id] = {
          carrier: r.shipping_carrier ?? undefined,
          tracking: r.shipping_tracking_number ?? undefined,
          shipped_at: r.shipped_at ? new Date(r.shipped_at).toISOString() : null,
          delivered_at: r.delivered_at ? new Date(r.delivered_at).toISOString() : null,
        };
      }
    }
  } catch {}

  const isAdmin = role === 'admin' || role === 'staff';
  const data = orders.map((o: any) => ({
    id: o.id,
    order_number: o.order_number ?? undefined,
    status: o.status,
    created_at: o.created_at,
    currency: o.currency,
    total_amount: Number(o.total_amount ?? 0),
    shipping_carrier: shippingById[o.id]?.carrier,
    shipping_tracking_number: shippingById[o.id]?.tracking,
    shipped_at: shippingById[o.id]?.shipped_at ?? null,
    delivered_at: shippingById[o.id]?.delivered_at ?? null,
    shipping_status_label: (() => {
      const s = String(o.status || '').toLowerCase();
      if (shippingById[o.id]?.delivered_at) return 'Teslim edildi';
      if (shippingById[o.id]?.shipped_at) return 'Kargoya verildi';
      if (s === 'shipped') return 'Kargoya verildi';
      if (s === 'delivered') return 'Teslim edildi';
      if (s === 'cancelled') return 'İptal edildi';
      if (s === 'refunded') return 'İade edildi';
      // pending, paid, processing
      return 'Hazırlanıyor';
    })(),
    tracking_number: shippingById[o.id]?.tracking || undefined,
    // Include extra fields (customer + address) only for admin/staff when listing all
    customer: (isAdmin && scope === 'all') ? {
      id: o.user?.id,
      email: o.user?.email,
      first_name: o.user?.first_name || undefined,
      last_name: o.user?.last_name || undefined,
      full_name: [o.user?.first_name, o.user?.last_name].filter(Boolean).join(' ') || undefined,
    } : undefined,
    shipping_address: (isAdmin && scope === 'all') ? (o.shipping_address ? {
      label: o.shipping_address.label || undefined,
      street: o.shipping_address.street,
      city: o.shipping_address.city,
      state: o.shipping_address.state || undefined,
      postal_code: o.shipping_address.postal_code || undefined,
      country: o.shipping_address.country,
      phone: o.shipping_address.phone || undefined,
      line: [
        o.shipping_address.street,
        [o.shipping_address.city, o.shipping_address.state].filter(Boolean).join(' '),
        [o.shipping_address.postal_code, o.shipping_address.country].filter(Boolean).join(' ')
      ].filter(Boolean).join(', ')
    } : null) : undefined,
    items: (o.items || []).map((it: any) => ({
      product_id: it.product_id,
      title: it.product?.title || 'Ürün',
      quantity: it.quantity,
      unit_price: Number(it.unit_price ?? 0),
      total_price: Number(it.total_price ?? 0),
    })),
  }));

  return NextResponse.json(data);
}
