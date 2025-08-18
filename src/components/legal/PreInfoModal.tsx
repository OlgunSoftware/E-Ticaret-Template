"use client";
import { Fragment, useMemo } from "react";
import { createPortal } from "react-dom";
import { SELLER } from "@/data/legal";
import { formatPrice } from "@/lib/format";
import type { CartItem } from "@/types";

export type PreInfoModalProps = {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  currency: string;
  deliveryDays?: string; // e.g., "3-5 iş günü"
  rightOfWithdrawalDays?: number; // e.g., 14
  shippingCarrierName?: string;
  shippingFee?: number;
};

export default function PreInfoModal({ open, onClose, items, currency, deliveryDays = "3-5 iş günü", rightOfWithdrawalDays = 14, shippingCarrierName, shippingFee = 0 }: PreInfoModalProps) {
  const total = useMemo(() => items.reduce((s, i) => s + i.price.value * i.quantity, 0), [items]);
  const grandTotal = useMemo(() => total + (shippingFee || 0), [total, shippingFee]);
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
  <div className="relative bg-white w-[min(100%,680px)] max-h-[85vh] rounded-2xl shadow-2xl overflow-y-auto overscroll-contain">
        <header className="sticky top-0 z-10 px-6 py-4 border-b bg-white">
          <h3 className="text-lg font-semibold">Ön Bilgilendirme Formu</h3>
        </header>
        <div className="p-6 overflow-y-auto text-sm leading-6 text-gray-800 space-y-6">
          <section>
            <h4 className="font-medium text-gray-900 mb-2">A. Satıcı Bilgileri</h4>
            <ul className="space-y-1">
              <li><span className="text-gray-500">Unvan:</span> {SELLER.name}</li>
              {SELLER.mersisNo && <li><span className="text-gray-500">MERSİS No:</span> {SELLER.mersisNo}</li>}
              {(SELLER.taxOffice || SELLER.taxNo) && (
                <li><span className="text-gray-500">Vergi Dairesi/No:</span> {[SELLER.taxOffice, SELLER.taxNo].filter(Boolean).join(" / ")}</li>
              )}
              <li><span className="text-gray-500">Adres:</span> {SELLER.address}</li>
              {SELLER.phone && <li><span className="text-gray-500">Telefon:</span> {SELLER.phone}</li>}
              {SELLER.email && <li><span className="text-gray-500">E-posta:</span> {SELLER.email}</li>}
              {SELLER.website && <li><span className="text-gray-500">Web:</span> {SELLER.website}</li>}
            </ul>
          </section>

          <section>
            <h4 className="font-medium text-gray-900 mb-2">B. Mal/Hizmetin Temel Nitelikleri ve Fiyat</h4>
            <div className="rounded-lg border bg-gray-50">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-gray-600">
                    <th className="px-3 py-2 font-medium">Ürün</th>
                    <th className="px-3 py-2 font-medium">Adet</th>
                    <th className="px-3 py-2 font-medium text-right">Birim Fiyat</th>
                    <th className="px-3 py-2 font-medium text-right">Ara Toplam</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((i) => (
                    <tr key={i.productId} className="border-t">
                      <td className="px-3 py-2 pr-6 max-w-[280px] truncate">{i.title}</td>
                      <td className="px-3 py-2">{i.quantity}</td>
                      <td className="px-3 py-2 text-right">{formatPrice({ value: i.price.value, currency })}</td>
                      <td className="px-3 py-2 text-right">{formatPrice({ value: i.price.value * i.quantity, currency })}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t bg-white">
                    <td className="px-3 py-2" colSpan={3}><span className="font-medium">Ara Toplam</span></td>
                    <td className="px-3 py-2 text-right"><span className="font-semibold">{formatPrice({ value: total, currency })}</span></td>
                  </tr>
                  <tr className="bg-white">
                    <td className="px-3 py-2" colSpan={3}><span className="font-medium">Kargo{shippingCarrierName ? ` (${shippingCarrierName})` : ''}</span></td>
                    <td className="px-3 py-2 text-right"><span className="font-semibold">{formatPrice({ value: shippingFee || 0, currency })}</span></td>
                  </tr>
                  <tr className="border-t bg-white">
                    <td className="px-3 py-2" colSpan={3}><span className="font-medium">Genel Toplam</span></td>
                    <td className="px-3 py-2 text-right"><span className="font-semibold">{formatPrice({ value: grandTotal, currency })}</span></td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <p className="text-gray-600 mt-2">Fiyatlara tüm vergiler dahildir. Kargo ücreti, varsa sipariş özeti aşamasında ayrıca belirtilir.</p>
          </section>

          <section>
            <h4 className="font-medium text-gray-900 mb-2">C. Teslimat Bilgileri</h4>
            <p>Ürün(ler) {deliveryDays} içerisinde anlaşmalı kargo ile teslim edilir. Teslimat bedeli, sipariş aşamasında ayrıca gösterilecek olup mesafeye göre değişebilir.</p>
          </section>

          <section>
            <h4 className="font-medium text-gray-900 mb-2">D. Cayma Hakkı</h4>
            <p>Tüketici, mesafeli sözleşmelerde ürünün tesliminden itibaren {rightOfWithdrawalDays} gün içinde herhangi bir gerekçe göstermeksizin ve cezai şart ödemeksizin cayma hakkını kullanabilir.</p>
            <ul className="list-disc pl-5 mt-2 space-y-1 text-gray-700">
              <li>Hijyen nedeniyle iadesi uygun olmayan ürünlerde ambalaj açılmışsa cayma hakkı kullanılamaz.</li>
              <li>Cayma hakkının kullanımı ve iade süreçleri için {SELLER.email || "destek e-posta"} üzerinden iletişime geçiniz.</li>
            </ul>
          </section>

          <section>
            <h4 className="font-medium text-gray-900 mb-2">E. Şikayet ve İtiraz</h4>
            <p>Şikayet ve itirazlarınızı {SELLER.email || "e-posta"} üzerinden iletebilirsiniz. Tüketici hakem heyetlerine ve tüketici mahkemelerine başvuru hakkınız saklıdır.</p>
          </section>
        </div>
        <footer className="px-6 py-4 border-t bg-white flex justify-end gap-3">
          <button onClick={onClose} className="rounded-lg px-4 py-2 text-sm bg-gray-100 hover:bg-gray-200">Kapat</button>
        </footer>
      </div>
    </div>,
    document.body
  );
}
