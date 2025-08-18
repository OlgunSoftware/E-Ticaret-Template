import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { cookies, headers } from "next/headers";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { revalidatePath } from "next/cache";
import type { NextAuthOptions } from "next-auth";

type Product = { id: number; title: string; slug: string; stock: number; price: number; currency: string; };

async function buildBaseUrl() {
  const h = await headers();
  const proto = h.get('x-forwarded-proto') || 'https';
  const host = h.get('host') || (process.env.NEXTAUTH_URL ? new URL(process.env.NEXTAUTH_URL).host : 'localhost');
  return `${proto}://${host}`;
}

async function getAllProducts(): Promise<Product[]> {
  const cookieHeader = cookies().toString();
  const base = await buildBaseUrl();
  const res = await fetch(`${base}/api/admin/products`, { cache: 'no-store', headers: { Cookie: cookieHeader } });
  if (!res.ok) return [] as Product[];
  return res.json();
}

export default async function AdminProductsPage() {
  const session = await getServerSession(authOptions as unknown as NextAuthOptions);
  const role = (session?.user as any)?.role ?? 'customer';
  if (role !== 'admin' && role !== 'staff') {
    redirect("/account");
  }

  const products = await getAllProducts();

  return (
    <div className="bg-white rounded-xl shadow p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Ürünler · Stok Yönetimi</h2>
      </div>
  <CreateProductForm />
  <div className="h-4" />
      <div className="grid gap-3">
        {products.map((p) => (
          <div key={p.id} className="rounded-xl shadow-md bg-white p-4">
            <div className="grid grid-cols-1 md:grid-cols-[80px_1.2fr_1fr_180px_150px_180px_140px_100px] items-center gap-3">
              <div className="font-mono text-sm text-gray-600">#{p.id}</div>
              <div className="font-medium text-gray-900 truncate">{p.title}</div>
              <div className="text-gray-500 truncate">{p.slug}</div>
              <div>
                <AdminPriceInlineForm productId={p.id} price={p.price} />
              </div>
              <div>
                <AdminCurrencyInlineForm productId={p.id} currency={p.currency} />
              </div>
              <div>
                <AdminStockInlineForm productId={p.id} stock={p.stock} />
              </div>
              <div className="text-xs text-gray-500">Kaydet ile güncelle</div>
              <div>
                <DeleteProductButton productId={p.id} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const revalidate = 0;

function AdminStockInlineForm({ productId, stock }: { productId: number; stock: number; }) {
  return (
    <form action={async (formData: FormData) => {
      "use server";
      const newStockStr = formData.get('stock') as string | null;
      const newStock = newStockStr ? parseInt(newStockStr, 10) : NaN;
      if (Number.isNaN(newStock) || newStock < 0) return;
  const cookieHeader = cookies().toString();
  const base = await buildBaseUrl();
  await fetch(`${base}/api/products/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
        body: JSON.stringify({ id: productId, stock: newStock })
      });
  revalidatePath('/admin/products');
    }} className="flex items-center gap-2">
      <input name="stock" defaultValue={stock} type="number" min={0} className="w-24 border rounded px-2 py-1 text-sm" />
      <button className="px-3 py-1.5 bg-black text-white rounded text-xs">Kaydet</button>
    </form>
  );
}

function CreateProductForm() {
  return (
    <form action={async (formData: FormData) => {
      "use server";
      const title = (formData.get('title') as string | null)?.trim() || '';
      const slug = (formData.get('slug') as string | null)?.trim() || '';
      const priceStr = (formData.get('price') as string | null) || '0';
      const currency = ((formData.get('currency') as string | null) || 'TRY').toUpperCase();
      const stockStr = (formData.get('stock') as string | null) || '0';
  const description_md = (formData.get('description_md') as string | null) || '';
  const image_url = (formData.get('image_url') as string | null) || '';
      const price = Number(priceStr);
      const stock = parseInt(stockStr, 10);
      if (!title || Number.isNaN(price) || price < 0 || Number.isNaN(stock) || stock < 0) return;
  const cookieHeader = cookies().toString();
  const base = await buildBaseUrl();
  await fetch(`${base}/api/admin/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
  body: JSON.stringify({ title, slug, price, currency, stock, description_md, image_url })
      });
      revalidatePath('/admin/products');
    }} className="grid grid-cols-1 md:grid-cols-6 gap-3 bg-white rounded-xl p-4 shadow-md">
      <input name="title" placeholder="Başlık" className="rounded-lg px-3 py-2 text-sm md:col-span-2 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black/10 outline-none" required />
      <input name="slug" placeholder="Slug (boş bırakılırsa otomatik)" className="rounded-lg px-3 py-2 text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black/10 outline-none" />
      <input name="price" type="number" step="0.01" min={0} placeholder="Fiyat" className="rounded-lg px-3 py-2 text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black/10 outline-none" required />
      <input name="currency" defaultValue="TRY" maxLength={3} className="rounded-lg px-3 py-2 text-sm uppercase bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black/10 outline-none" />
      <input name="stock" type="number" min={0} defaultValue={0} placeholder="Stok" className="rounded-lg px-3 py-2 text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black/10 outline-none" />
      <input name="image_url" placeholder="Resim URL" className="rounded-lg px-3 py-2 text-sm md:col-span-3 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black/10 outline-none" />
      <textarea name="description_md" placeholder="Açıklama (Markdown)" className="rounded-lg px-3 py-2 text-sm md:col-span-3 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black/10 outline-none" rows={2} />
      <div className="md:col-span-6 flex justify-end">
        <button className="px-3 py-1.5 bg-black text-white rounded text-xs">Ürün Ekle</button>
      </div>
    </form>
  );
}

function AdminPriceInlineForm({ productId, price }: { productId: number; price: number; }) {
  return (
    <form action={async (formData: FormData) => {
      "use server";
      const priceStr = formData.get('price') as string | null;
      const newPrice = priceStr ? Number(priceStr) : NaN;
      if (Number.isNaN(newPrice) || newPrice < 0) return;
  const cookieHeader = cookies().toString();
  const base = await buildBaseUrl();
  await fetch(`${base}/api/products/price`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
        body: JSON.stringify({ id: productId, price: newPrice })
      });
  revalidatePath('/admin/products');
    }} className="flex items-center gap-2">
      <input name="price" defaultValue={Number(price).toFixed(2)} step="0.01" min={0} type="number" className="w-28 border rounded px-2 py-1 text-sm" />
      <button className="px-3 py-1.5 bg-black text-white rounded text-xs">Kaydet</button>
    </form>
  );
}

function DeleteProductButton({ productId }: { productId: number }) {
  return (
    <form action={async () => {
      "use server";
  const cookieHeader = cookies().toString();
  const base = await buildBaseUrl();
  await fetch(`${base}/api/admin/products`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
  body: JSON.stringify({ id: productId, hard: true })
      });
      revalidatePath('/admin/products');
    }}>
      <button className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded text-xs">Sil</button>
    </form>
  );
}

// Compare-at price alanı kaldırıldı

function AdminCurrencyInlineForm({ productId, currency }: { productId: number; currency: string; }) {
  return (
    <form action={async (formData: FormData) => {
      "use server";
      const c = (formData.get('currency') as string | null)?.toUpperCase();
      if (!c || !/^[A-Z]{3}$/.test(c)) return;
  const cookieHeader = cookies().toString();
  const base = await buildBaseUrl();
  await fetch(`${base}/api/products/price`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
        body: JSON.stringify({ id: productId, currency: c })
      });
  revalidatePath('/admin/products');
    }} className="flex items-center gap-2">
      <input name="currency" defaultValue={currency} maxLength={3} className="w-20 uppercase border rounded px-2 py-1 text-sm" />
      <button className="px-3 py-1.5 bg-black text-white rounded text-xs">Kaydet</button>
    </form>
  );
}
