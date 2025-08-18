"use client";
import { createPortal } from "react-dom";
import { useMemo } from "react";
import { SELLER } from "@/data/legal";
import { formatPrice } from "@/lib/format";
import type { CartItem } from "@/types";

export type DistanceSalesModalProps = {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  currency: string;
  deliveryDays?: string; // e.g., "3-5 iş günü"
  rightOfWithdrawalDays?: number; // e.g., 14
  buyerName?: string;
  shippingCarrierName?: string;
  shippingFee?: number;
};

export default function DistanceSalesModal({ open, onClose, items, currency, deliveryDays = "3-5 iş günü", rightOfWithdrawalDays = 14, buyerName, shippingCarrierName, shippingFee = 0 }: DistanceSalesModalProps) {
  const total = useMemo(() => items.reduce((s, i) => s + i.price.value * i.quantity, 0), [items]);
  const grandTotal = useMemo(() => total + (shippingFee || 0), [total, shippingFee]);
  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white w-[min(100%,760px)] max-h-[85vh] rounded-2xl shadow-2xl overflow-y-auto overscroll-contain">
        <header className="sticky top-0 z-10 px-6 py-4 border-b bg-white">
          <h3 className="text-lg font-semibold">Mesafeli Satış Sözleşmesi</h3>
        </header>
        <div className="p-6 overflow-y-auto text-sm leading-6 text-gray-800 space-y-6">
          <section>
            <h4 className="font-medium text-gray-900 mb-2">Madde 1 - Taraflar</h4>
            <p><span className="text-gray-600">Satıcı:</span> {SELLER.name}, {SELLER.address}. {SELLER.phone ? `Tel: ${SELLER.phone}. ` : ""}{SELLER.email ? `E-posta: ${SELLER.email}.` : ""}</p>
            <p><span className="text-gray-600">Alıcı:</span> {buyerName || "Web sitesi kullanıcısı (Tüketici)"}.</p>
          </section>

          <section>
            <h4 className="font-medium text-gray-900 mb-2">Madde 2 - Konu</h4>
            <p>İşbu sözleşmenin konusu, Alıcı'nın {SELLER.website || "web sitesi"} üzerinden elektronik ortamda siparişini verdiği aşağıda nitelikleri ve satış fiyatı belirtilen mal/hizmetin satışı ve teslimi ile tarafların hak ve yükümlülüklerinin 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümleri uyarınca belirlenmesidir.</p>
          </section>

          <section>
            <h4 className="font-medium text-gray-900 mb-2">Madde 3 - Sözleşme Konusu Ürün(ler) ve Ödeme Bilgileri</h4>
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
                      <td className="px-3 py-2 pr-6 max-w-[320px] truncate">{i.title}</td>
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
            <p className="text-gray-600 mt-2">Vergiler dahildir. Kargo ücreti, varsa ayrıca gösterilir.</p>
          </section>

          <section>
            <h4 className="font-medium text-gray-900 mb-2">Madde 4 - Teslimat ve İfa</h4>
            <p>Ürün(ler) {deliveryDays} içinde Alıcı'nın belirttiği adrese teslim edilir. Teslimatlar anlaşmalı kargo ile gerçekleştirilir. Mücbir sebep ve olağanüstü durumlar teslim sürelerini etkileyebilir.</p>
          </section>

          <section>
            <h4 className="font-medium text-gray-900 mb-2">Madde 5 - Cayma Hakkı</h4>
            <p>Alıcı, ürünün tesliminden itibaren {rightOfWithdrawalDays} gün içinde hiçbir gerekçe göstermeksizin ve cezai şart ödemeksizin cayma hakkını kullanabilir. Cayma hakkı bildirimleri {SELLER.email || "satıcı e-posta"} üzerinden yapılabilir.</p>
            <p className="mt-2">Cayma hakkının istisnaları (Mesafeli Sözleşmeler Yönetmeliği m.15) saklıdır; özellikle ambalajı açılmış kişisel kullanım/hijyen ürünlerinde cayma hakkı kullanılamaz.</p>
          </section>

          <section>
            <h4 className="font-medium text-gray-900 mb-2">Madde 6 - Şikayet ve Uyuşmazlıkların Çözümü</h4>
            <p>Şikayet ve talepler {SELLER.email || "e-posta"} üzerinden iletilebilir. Tüketici, parasal sınırlar dahilinde yerleşim yerindeki veya işlemin yapıldığı yerdeki Tüketici Hakem Heyetleri ile Tüketici Mahkemelerine başvurabilir.</p>
          </section>

          <section>
            <h4 className="font-medium text-gray-900 mb-2">Madde 7 - Yürürlük</h4>
            <p>Alıcı'nın elektronik ortamda sözleşmeyi onaylaması ile işbu sözleşme kurulmuş sayılır ve taraflarca yürürlüğe girer.</p>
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
