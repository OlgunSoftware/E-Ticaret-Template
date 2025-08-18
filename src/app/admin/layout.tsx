import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import type { NextAuthOptions } from "next-auth";
import type { ReactNode } from "react";
import AdminLiveAnalytics from "@/components/admin/AdminLiveAnalytics";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await getServerSession(authOptions as unknown as NextAuthOptions);
  const role = (session?.user as any)?.role ?? 'customer';
  if (role !== 'admin' && role !== 'staff') {
    redirect("/account");
  }
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-semibold">Yönetim</h1>
          <nav className="flex items-center gap-3 text-sm">
            <Link href="/admin" className="text-gray-700 hover:text-black">Panel</Link>
            <span className="text-gray-300">/</span>
            <Link href="/admin/orders" className="text-gray-700 hover:text-black">Siparişler</Link>
            <span className="text-gray-300">/</span>
            <Link href="/admin/products" className="text-gray-700 hover:text-black">Ürünler</Link>
          </nav>
        </div>
        <div className="mb-6">
          {/* Canlı ziyaretçi ve toplam ziyaret kartı */}
          <AdminLiveAnalytics />
        </div>
        {children}
      </div>
    </div>
  );
}
