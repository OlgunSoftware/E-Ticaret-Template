"use client";
import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/store/cart";
import { formatPrice } from "@/lib/format";

export default function CartPage() {
  const { state, total, setQty, remove, clear } = useCart();
  const currency = state.items[0]?.price.currency ?? "TRY";

    if (state.items.length === 0) {
      return (
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h1 className="text-3xl font-bold mb-2">Sepetiniz boş</h1>
          <p className="text-gray-500 mb-6">Henüz ürün eklemediniz. Alışverişe başlayın!</p>
          <Link href="/products" className="inline-block rounded-lg bg-black text-white px-6 py-3 font-semibold shadow hover:bg-gray-800 transition">Ürünlere Git</Link>
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-6xl px-4 sm:px-8 py-10">
        <h1 className="text-3xl font-bold mb-8">Sepetim</h1>
        <div className="grid lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-6">
            {state.items.map((item) => (
              <div key={item.productId} className="flex gap-6 items-center bg-white p-5 rounded-xl shadow-lg hover:shadow-xl transition">
                <div className="h-20 w-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-xl overflow-hidden flex items-center justify-center">
                  <img src={item.image || "/images/placeholder.svg"} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-lg font-semibold truncate">{item.title}</p>
                  <p className="text-sm text-gray-500 mt-1">{formatPrice(item.price)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => setQty(item.productId, Math.max(1, Number(e.target.value)))}
                    className="w-14 text-center border rounded-lg py-1 text-base font-medium"
                  />
                  <button onClick={() => remove(item.productId)} className="text-base text-red-600 hover:text-red-700 font-semibold px-2 py-1 rounded transition">Kaldır</button>
                </div>
              </div>
            ))}
            <button onClick={clear} className="text-base text-gray-600 hover:text-black font-semibold px-4 py-2 rounded-lg border mt-2 transition">Sepeti Temizle</button>
          </div>
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-lg p-6 h-fit sticky top-8">
            <div className="flex items-center justify-between mb-4">
              <span className="text-base text-gray-600">Ara Toplam</span>
              <span className="text-base font-semibold">{formatPrice({ value: total, currency })}</span>
            </div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-base text-gray-600">Kargo</span>
              <span className="text-base">—</span>
            </div>
            <div className="flex items-center justify-between text-xl font-bold mb-6">
              <span>Toplam</span>
              <span>{formatPrice({ value: total, currency })}</span>
            </div>
            <Link href="/checkout" className="block w-full text-center rounded-lg bg-black text-white py-3 text-lg font-semibold shadow hover:bg-gray-800 transition">Ödemeye Geç</Link>
          </div>
        </div>
      </div>
    );
}
