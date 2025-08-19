import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { cookies, headers } from "next/headers";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import type { NextAuthOptions } from "next-auth";

async function buildBaseUrl() {
  const h = await headers();
  const proto = h.get('x-forwarded-proto') || 'https';
  const host = h.get('host') || (process.env.NEXTAUTH_URL ? new URL(process.env.NEXTAUTH_URL).host : 'localhost');
  return `${proto}://${host}`;
}

async function getOrders(): Promise<any[]> {
  const cookieHeader = (await cookies()).toString();
  const base = await buildBaseUrl();
  const res = await fetch(`${base}/api/orders?status=all`, { cache: 'no-store', headers: { Cookie: cookieHeader } });
  if (!res.ok) return [];
  return res.json();
}

export default async function AdminOrdersPage() {
  const session = await getServerSession(authOptions as unknown as NextAuthOptions);
  const role = (session?.user as any)?.role ?? 'customer';
  if (role !== 'admin' && role !== 'staff') {
    redirect("/account");
  }
  const orders = await getOrders();

  const pieces = (o: any) => (o.items || []).reduce((s: number, it: any) => s + Number(it.quantity || 0), 0);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Siparişler</h2>
      </div>
      {orders.map((o) => (
        <div key={o.id} className="bg-white rounded-xl shadow p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="font-mono text-sm text-gray-600">#{o.order_number || o.id}</span>
              <span className="text-sm text-gray-500">{new Date(o.created_at).toLocaleString('tr-TR')}</span>
              <span className="text-sm px-2 py-0.5 rounded-full bg-gray-100 text-gray-800">{statusTR(o.status)}</span>
            </div>
            <div className="text-sm font-medium">{Number(o.total_amount).toFixed(2)} {o.currency} · {pieces(o)} parça</div>
          </div>
          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
            <div className="space-y-1">
              <div className="text-gray-500">Müşteri</div>
              <div className="text-gray-800">{o.customer?.full_name || o.customer?.email || '-'}</div>
              {o.customer?.email && <div className="text-gray-500">{o.customer.email}</div>}
              {o.shipping_address?.phone && <div className="text-gray-500">{o.shipping_address.phone}</div>}
            </div>
            <div className="space-y-1">
              <div className="text-gray-500">Adres</div>
              <div className="text-gray-800">{o.shipping_address?.line || '-'}</div>
            </div>
            <div className="space-y-1">
              <div className="text-gray-500">Kargo</div>
              <div className="text-gray-800">{o.shipping_carrier || '—'} {o.shipping_tracking_number ? `· ${o.shipping_tracking_number}` : ''}</div>
            </div>
          </div>
          <div className="mt-3 grid gap-2">
            <div className="text-xs text-gray-500">Ürünler</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {(o.items || []).map((it: any, idx: number) => (
                <div key={idx} className="rounded-lg bg-gray-50 p-2 flex items-center justify-between">
                  <div className="truncate text-gray-700">{it.title}</div>
                  <div className="text-xs text-gray-500">x{it.quantity} · {Number(it.total_price).toFixed(2)} {o.currency}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4">
            <AdminOrderInlineForm
              orderId={o.id}
              status={o.status}
              shipping_carrier={o.shipping_carrier}
              shipping_tracking_number={o.shipping_tracking_number}
              shipped={Boolean(o.shipped_at)}
              delivered={Boolean(o.delivered_at)}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function statusTR(value?: string) {
  switch ((value || '').toLowerCase()) {
    case 'pending': return 'Beklemede';
    case 'paid': return 'Ödendi';
    case 'processing': return 'Hazırlanıyor';
    case 'shipped': return 'Kargoya verildi';
    case 'delivered': return 'Teslim edildi';
    case 'cancelled': return 'İptal edildi';
    case 'refunded': return 'İade edildi';
    default: return value || '-';
  }
}

function AdminOrderInlineForm({ orderId, status, shipping_carrier, shipping_tracking_number, shipped, delivered }: { orderId: number; status?: string; shipping_carrier?: string | null; shipping_tracking_number?: string | null; shipped?: boolean; delivered?: boolean; }) {
  return (
    <form action={async (formData: FormData) => {
      "use server";
      const status = formData.get('status') as string | null;
      const shipping_carrier = formData.get('shipping_carrier') as string | null;
      const shipping_tracking_number = formData.get('shipping_tracking_number') as string | null;
      const shipped = formData.get('shipped') === 'on';
      const delivered = formData.get('delivered') === 'on';

  const cookieHeader = cookies().toString();
  const base = await buildBaseUrl();
  await fetch(`${base}/api/orders`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
        body: JSON.stringify({ id: orderId, status, shipping_carrier, shipping_tracking_number, shipped, delivered })
      });
    }} className="flex items-center gap-2">
      <select name="status" defaultValue={status || ''} className="border rounded px-2 py-1 text-sm">
        <option value="">Durumu değiştir</option>
        <option value="processing">Hazırlanıyor</option>
        <option value="shipped">Kargoya verildi</option>
        <option value="delivered">Teslim edildi</option>
        <option value="cancelled">İptal edildi</option>
        <option value="refunded">İade edildi</option>
      </select>
      <input name="shipping_carrier" defaultValue={shipping_carrier ?? ''} placeholder="Kargo firması" className="border rounded px-2 py-1 text-sm" />
      <input name="shipping_tracking_number" defaultValue={shipping_tracking_number ?? ''} placeholder="Takip No" className="border rounded px-2 py-1 text-sm" />
      <label className="text-xs text-gray-600 flex items-center gap-1">
        <input type="checkbox" name="shipped" defaultChecked={!!shipped} /> Kargoya verildi
      </label>
      <label className="text-xs text-gray-600 flex items-center gap-1">
        <input type="checkbox" name="delivered" defaultChecked={!!delivered} /> Teslim edildi
      </label>
      <button className="px-3 py-1.5 bg-black text-white rounded text-xs">Kaydet</button>
    </form>
  );
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const revalidate = 0;
