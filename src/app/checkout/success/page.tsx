"use client";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";
import { IconCheckCircle } from "@/components/icons";

export default function CheckoutSuccess() {
  const params = useSearchParams();
  const orderNo = params?.get("no") || params?.get("order");

  return (
    <Suspense fallback={null}>
    <div className="mx-auto max-w-2xl px-4 py-20">
      <div className="bg-white rounded-2xl shadow-xl p-8 sm:p-10 text-center">
        <div className="mx-auto w-16 h-16 rounded-full bg-green-50 flex items-center justify-center">
          <IconCheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight mt-5">Siparişiniz alındı</h1>
        <p className="text-gray-600 mt-2">Teşekkürler! Siparişiniz başarıyla oluşturuldu.</p>
        {orderNo && (
          <p className="mt-3 text-sm text-gray-500">
            Sipariş No: <span className="font-mono text-gray-800">#{orderNo}</span>
          </p>
        )}

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Link href="/products" className="inline-flex items-center justify-center rounded-xl px-4 py-3 bg-black text-white text-sm font-medium hover:bg-black/90">
            Alışverişe devam et
          </Link>
          <Link href="/account/me" className="inline-flex items-center justify-center rounded-xl px-4 py-3 bg-gray-100 text-gray-800 text-sm font-medium hover:bg-gray-200">
            Hesabım / Siparişlerim
          </Link>
        </div>
      </div>
    </div>
  </Suspense>
  );
}
