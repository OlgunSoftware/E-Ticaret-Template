import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { cookies, headers } from "next/headers";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { revalidatePath } from "next/cache";
import type { NextAuthOptions } from "next-auth";

type Product = { id: number; title: string; slug: string; stock: number; price: number; currency: string; description_md?: string | null; category_id?: number | null; images?: { id: number; url: string }[] };

type Category = { id: number; name: string };

async function buildBaseUrl() {
  const h = await headers();
  const proto = h.get('x-forwarded-proto') || 'https';
  const host = h.get('host') || (process.env.NEXTAUTH_URL ? new URL(process.env.NEXTAUTH_URL).host : 'localhost');
  return `${proto}://${host}`;
}

async function getAllProducts(): Promise<Product[]> {
  const cookieHeader = (await cookies()).toString();
  const base = await buildBaseUrl();
  const res = await fetch(`${base}/api/admin/products`, { cache: 'no-store', headers: { Cookie: cookieHeader } });
  if (!res.ok) return [] as Product[];
  return res.json();
}

async function getCategories(): Promise<Category[]> {
  const cookieHeader = (await cookies()).toString();
  const base = await buildBaseUrl();
  const res = await fetch(`${base}/api/admin/categories`, { cache: 'no-store', headers: { Cookie: cookieHeader } });
  if (!res.ok) return [] as Category[];
  return res.json();
}

export default async function AdminProductsPage() {
  const session = await getServerSession(authOptions as unknown as NextAuthOptions);
  const role = (session?.user as any)?.role ?? 'customer';
  if (role !== 'admin' && role !== 'staff') {
    redirect("/account");
  }

  const [products, categories] = await Promise.all([getAllProducts(), getCategories()]);

  return (
    <div className="w-full max-w-none bg-white rounded-xl shadow-md p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Ürünler · Stok/Kategori/Resim Yönetimi</h2>
      </div>

      {/* Kategori oluştur (ayrı form, nested form hatasını önlemek için burada) */}
  <div className="mb-4 bg-white rounded-xl p-3 shadow-md">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="text-sm font-medium text-gray-700">Kategori Ekle:</div>
          <CreateCategoryInline />
          <div className="text-xs text-gray-500 ml-auto">Toplam kategori: {categories.length}</div>
        </div>
      </div>

      <CreateProductForm categories={categories} />
  <div className="h-4" />
      <div className="grid gap-3">
        {products.map((p) => (
          <div key={p.id} className="rounded-xl shadow-md bg-white p-4">
            {/* Header: ID, Title, Slug, Delete */}
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="text-xs text-gray-500 font-mono">#{p.id}</div>
                <div className="text-base font-semibold text-gray-900 break-words mt-0.5">{p.title}</div>
                <div className="text-sm text-gray-500 break-all">{p.slug}</div>
              </div>
              <div className="shrink-0">
                <DeleteProductButton productId={p.id} />
              </div>
            </div>

            {/* Fields in vertical layout (2 columns on >=sm) */}
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-gray-500 mb-1">Fiyat</div>
                <AdminPriceInlineForm productId={p.id} price={p.price} />
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Para Birimi</div>
                <AdminCurrencyInlineForm productId={p.id} currency={p.currency} />
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Stok</div>
                <AdminStockInlineForm productId={p.id} stock={p.stock} />
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Kategori</div>
                <AdminCategoryInlineForm productId={p.id} categoryId={p.category_id ?? null} categories={categories} />
              </div>
              <div>
                <div className="text-xs text-gray-500 mb-1">Açıklama (Markdown)</div>
                <AdminDescriptionInlineForm productId={p.id} description_md={p.description_md ?? ''} />
              </div>
              <div className="sm:col-span-2">
                <div className="text-xs text-gray-500 mb-1">Görsel URL</div>
                <AdminImageInlineForm productId={p.id} imageUrl={p.images?.[0]?.url ?? ''} />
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
  const cookieHeader = (await cookies()).toString();
  const base = await buildBaseUrl();
  await fetch(`${base}/api/products/stock`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
        body: JSON.stringify({ id: productId, stock: newStock })
      });
  revalidatePath('/admin/products');
    }} className="flex items-center gap-2">
      <input name="stock" defaultValue={stock} type="number" min={0} className="w-full max-w-xs border rounded px-2 py-1 text-sm" />
      <button className="px-3 py-1.5 bg-black text-white rounded text-xs">Kaydet</button>
    </form>
  );
}

function AdminDescriptionInlineForm({ productId, description_md }: { productId: number; description_md: string; }) {
  return (
    <form action={async (formData: FormData) => {
      "use server";
      const desc = (formData.get('description_md') as string | null) ?? '';
      const cookieHeader = (await cookies()).toString();
      const base = await buildBaseUrl();
      await fetch(`${base}/api/admin/products`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
        body: JSON.stringify({ id: productId, description_md: desc })
      });
      revalidatePath('/admin/products');
    }} className="flex flex-col gap-2">
      <textarea name="description_md" defaultValue={description_md} rows={4} className="w-full border rounded px-2 py-2 text-sm" placeholder="Ürün açıklaması (Markdown destekli)" />
      <div className="flex justify-end">
        <button className="px-3 py-1.5 bg-black text-white rounded text-xs">Kaydet</button>
      </div>
    </form>
  );
}

function CreateProductForm({ categories }: { categories: Category[] }) {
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
      const category_id_str = (formData.get('category_id') as string | null) || '';
      const category_id = category_id_str ? Number(category_id_str) : null;
      const price = Number(priceStr);
      const stock = parseInt(stockStr, 10);
      if (!title || Number.isNaN(price) || price < 0 || Number.isNaN(stock) || stock < 0) return;
  const cookieHeader = (await cookies()).toString();
  const base = await buildBaseUrl();
  await fetch(`${base}/api/admin/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
  body: JSON.stringify({ title, slug, price, currency, stock, description_md, image_url, category_id })
      });
      revalidatePath('/admin/products');
    }} className="grid grid-cols-1 md:grid-cols-6 gap-3 bg-white rounded-xl p-4 shadow-md">
      <input name="title" placeholder="Başlık" className="rounded-lg px-3 py-2 text-sm md:col-span-2 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black/10 outline-none" required />
      <input name="slug" placeholder="Slug (boş bırakılırsa otomatik)" className="rounded-lg px-3 py-2 text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black/10 outline-none" />
      <input name="price" type="number" step="0.01" min={0} placeholder="Fiyat" className="rounded-lg px-3 py-2 text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black/10 outline-none" required />
      <input name="currency" defaultValue="TRY" maxLength={3} className="rounded-lg px-3 py-2 text-sm uppercase bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black/10 outline-none" />
      <input name="stock" type="number" min={0} defaultValue={0} placeholder="Stok" className="rounded-lg px-3 py-2 text-sm bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black/10 outline-none" />
  <input name="image_url" placeholder="Resim URL" className="rounded-lg px-3 py-2 text-sm md:col-span-3 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black/10 outline-none w-full" />
  <textarea name="description_md" placeholder="Açıklama (Markdown)" className="rounded-lg px-3 py-2 text-sm md:col-span-3 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black/10 outline-none" rows={2} />
      <select name="category_id" className="rounded-lg px-3 py-2 text-sm md:col-span-2 bg-gray-50 focus:bg-white focus:ring-2 focus:ring-black/10 outline-none">
        <option value="">Kategori (opsiyonel)</option>
        {categories.map(c => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>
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
  const cookieHeader = (await cookies()).toString();
  const base = await buildBaseUrl();
  await fetch(`${base}/api/products/price`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
        body: JSON.stringify({ id: productId, price: newPrice })
      });
  revalidatePath('/admin/products');
    }} className="flex items-center gap-2">
      <input name="price" defaultValue={Number(price).toFixed(2)} step="0.01" min={0} type="number" className="w-full max-w-xs border rounded px-2 py-1 text-sm" />
      <button className="px-3 py-1.5 bg-black text-white rounded text-xs">Kaydet</button>
    </form>
  );
}

function DeleteProductButton({ productId }: { productId: number }) {
  return (
    <form action={async () => {
      "use server";
  const cookieHeader = (await cookies()).toString();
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
  const cookieHeader = (await cookies()).toString();
  const base = await buildBaseUrl();
  await fetch(`${base}/api/products/price`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
        body: JSON.stringify({ id: productId, currency: c })
      });
  revalidatePath('/admin/products');
    }} className="flex items-center gap-2">
      <input name="currency" defaultValue={currency} maxLength={3} className="w-full max-w-[6rem] uppercase border rounded px-2 py-1 text-sm" />
      <button className="px-3 py-1.5 bg-black text-white rounded text-xs">Kaydet</button>
    </form>
  );
}

function AdminImageInlineForm({ productId, imageUrl }: { productId: number; imageUrl: string; }) {
  return (
    <form action={async (formData: FormData) => {
      "use server";
      const url = (formData.get('image_url') as string | null)?.trim() || '';
  const cookieHeader = (await cookies()).toString();
      const base = await buildBaseUrl();
      await fetch(`${base}/api/admin/products`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
        body: JSON.stringify({ id: productId, image_url: url })
      });
      revalidatePath('/admin/products');
    }} className="flex items-center gap-2">
  <input name="image_url" defaultValue={imageUrl} className="w-72 md:w-96 border rounded px-2 py-1 text-sm" placeholder="Görsel URL" />
      <button className="px-3 py-1.5 bg-black text-white rounded text-xs">Kaydet</button>
    </form>
  );
}

function AdminCategoryInlineForm({ productId, categoryId, categories }: { productId: number; categoryId: number | null; categories: Category[]; }) {
  return (
    <form action={async (formData: FormData) => {
      "use server";
      const cidStr = (formData.get('category_id') as string | null) || '';
      const cid = cidStr ? Number(cidStr) : null;
  const cookieHeader = (await cookies()).toString();
      const base = await buildBaseUrl();
      await fetch(`${base}/api/admin/products`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
        body: JSON.stringify({ id: productId, category_id: cid })
      });
      revalidatePath('/admin/products');
    }} className="flex items-center gap-2">
      <select name="category_id" defaultValue={categoryId ?? ''} className="w-full max-w-md border rounded px-2 py-1 text-sm">
        <option value="">Kategori Yok</option>
        {categories.map(c => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>
      <button className="px-3 py-1.5 bg-black text-white rounded text-xs">Kaydet</button>
    </form>
  );
}

function CreateCategoryInline() {
  return (
    <form action={async (formData: FormData) => {
      "use server";
      const name = (formData.get('new_category') as string | null)?.trim() || '';
      if (!name) return;
      const cookieHeader = (await cookies()).toString();
      const base = await buildBaseUrl();
      const res = await fetch(`${base}/api/admin/categories`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookieHeader },
        body: JSON.stringify({ name })
      });
      if (!res.ok) {
        console.error('Kategori ekleme hatası', await res.text());
      }
      revalidatePath('/admin/products');
    }} className="flex items-center gap-2 md:col-span-2">
      <input name="new_category" className="flex-1 border rounded px-2 py-1 text-sm" placeholder="Yeni kategori ekle" />
      <button className="px-3 py-1.5 bg-gray-700 text-white rounded text-xs">Kategori Ekle</button>
    </form>
  );
}
