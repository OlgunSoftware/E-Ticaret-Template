import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import type { NextAuthOptions } from "next-auth";

export default async function AdminHome() {
  const session = await getServerSession(authOptions as unknown as NextAuthOptions);
  const role = (session?.user as any)?.role ?? 'customer';
  if (role !== 'admin' && role !== 'staff') {
    redirect("/account");
  }
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <Link href="/admin/orders" className="p-6 rounded-xl bg-white shadow hover:shadow-md transition">
        <div className="text-lg font-semibold">Siparişler</div>
        <div className="text-sm text-gray-500 mt-1">Sipariş durumlarını ve kargo bilgilerini yönetin</div>
      </Link>
      <Link href="/admin/products" className="p-6 rounded-xl bg-white shadow hover:shadow-md transition">
        <div className="text-lg font-semibold">Ürünler</div>
        <div className="text-sm text-gray-500 mt-1">Stokları hızlıca güncelleyin</div>
      </Link>
    </div>
  );
}
