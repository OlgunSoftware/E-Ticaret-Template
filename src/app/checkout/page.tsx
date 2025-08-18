"use client";
import { useEffect, useMemo, useState } from "react";
import { useCart } from "@/store/cart";
import { formatPrice } from "@/lib/format";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { IconMapPin } from "@/components/icons";
import PreInfoModal from "@/components/legal/PreInfoModal";
import DistanceSalesModal from "@/components/legal/DistanceSalesModal";

type Address = {
  id: number;
  label?: string | null;
  street: string;
  city: string;
  state?: string | null;
  postal_code?: string | null;
  country: string;
  phone?: string | null;
  is_default: boolean;
};

export default function CheckoutPage() {
  const { state, total, clear } = useCart();
  const currency = state.items[0]?.price.currency ?? "TRY";
  const router = useRouter();
  const { data: session } = useSession();
  type SessionUserName = { name?: string | null; first_name?: string | null; last_name?: string | null };
  const buyerName = useMemo(() => {
    const u = session?.user as unknown as SessionUserName | undefined;
    if (!u) return undefined;
    const full = [u.first_name, u.last_name].filter(Boolean).join(' ');
    return (full || u.name || undefined) as string | undefined;
  }, [session?.user]);

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  const [agreePreContract, setAgreePreContract] = useState(false);
  const [agreeDistanceSales, setAgreeDistanceSales] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPreInfo, setShowPreInfo] = useState(false);
  const [showDistanceSales, setShowDistanceSales] = useState(false);
  const SHIPPING_OPTIONS = [
    { id: 'yurtici', name: 'Yurtiçi Kargo', fee: { TRY: 49.9, USD: 4.9, EUR: 4.5 } },
    { id: 'aras', name: 'Aras Kargo', fee: { TRY: 39.9, USD: 3.9, EUR: 3.5 } },
    { id: 'mng', name: 'MNG Kargo', fee: { TRY: 44.9, USD: 4.2, EUR: 3.9 } },
  ] as const;
  const [shippingId, setShippingId] = useState<(typeof SHIPPING_OPTIONS)[number]['id']>('aras');
  const shipping = useMemo(() => SHIPPING_OPTIONS.find(o => o.id === shippingId)!, [SHIPPING_OPTIONS, shippingId]);
  const shippingFee = useMemo(() => Number((shipping?.fee as any)?.[currency] ?? 0), [shipping, currency]);

  // Load user addresses
  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch('/api/addresses', { credentials: 'include' });
        if (!res.ok) {
          if (res.status === 401) router.push('/account');
          return;
        }
        const data = await res.json();
        if (ignore) return;
        setAddresses(data || []);
        const def = (data || []).find((a: Address) => a.is_default) || (data || [])[0];
        setSelectedAddressId(def?.id ?? null);
      } catch {}
    }
    load();
    return () => { ignore = true; };
  }, [router]);

  const canSubmit = useMemo(() => {
    return state.items.length > 0 && !!selectedAddressId && agreePreContract && agreeDistanceSales && !submitting;
  }, [state.items.length, selectedAddressId, agreePreContract, agreeDistanceSales, submitting]);

  async function placeOrder() {
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      const payload = {
        shipping_address_id: selectedAddressId,
        payment_method: paymentMethod,
  items: state.items.map(i => ({ product_id: Number(i.productId), quantity: i.quantity })),
  pre_info_accepted: agreePreContract,
  distance_sales_accepted: agreeDistanceSales,
  shipping_carrier: shipping?.name,
  shipping_fee: shippingFee,
      };
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });
      if (res.status === 401) { router.push('/account'); return; }
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        alert(data?.error || 'Sipariş oluşturulamadı');
        return;
      }
  clear();
  const orderNo = data?.order_number || data?.order_id;
  router.push(`/checkout/success?no=${orderNo}`);
    } catch (e) {
      alert('Bir hata oluştu');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-semibold tracking-tight mb-8">Ödeme</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Address & Agreements */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white rounded-2xl p-6 shadow-lg">
            <h2 className="font-medium text-lg mb-4">Kargo</h2>
            <ul className="space-y-2 text-sm">
              {SHIPPING_OPTIONS.map(opt => (
                <li key={opt.id} className={`rounded-xl p-3 transition ${shippingId === opt.id ? 'bg-gray-50 shadow-sm' : 'bg-white hover:shadow'}`}>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="radio" name="ship" checked={shippingId === opt.id} onChange={() => setShippingId(opt.id)} />
                    <span className="flex-1">{opt.name}</span>
                    <span className="text-gray-900 font-medium">{formatPrice({ value: Number((opt.fee as any)[currency] ?? 0), currency })}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
          <section className="bg-white rounded-2xl p-6 shadow-lg">
            <h2 className="font-medium text-lg mb-4">Teslimat Adresi</h2>
            {addresses.length === 0 ? (
              <div className="text-sm text-gray-600">
                Kayıtlı adres bulunamadı. <a href="/account/me" className="underline">Adres ekleyin</a> ve buraya dönün.
              </div>
            ) : (
              <div>
                <ul className="space-y-3">
                  {addresses.map((a) => (
                    <li
                      key={a.id}
                      className={`rounded-xl p-4 transition shadow-sm ${selectedAddressId === a.id ? 'bg-gray-50 shadow-md' : 'bg-white hover:shadow-md'}`}
                    >
                      <label className="flex gap-4 items-start cursor-pointer">
                        <input
                          type="radio"
                          name="addr"
                          checked={selectedAddressId === a.id}
                          onChange={() => setSelectedAddressId(a.id)}
                          className="mt-1"
                        />
                        <div className="text-sm text-gray-700 flex-1">
                          <div className="flex items-center gap-2 font-medium text-gray-900">
                            <IconMapPin className="w-4 h-4 text-gray-500" />
                            <span>{a.label || 'Adres'}</span>
                          </div>
                          <div className="mt-1">{a.street}</div>
                          <div>{a.city}{a.state ? `, ${a.state}` : ''}{a.postal_code ? ` ${a.postal_code}` : ''}</div>
                          <div>{a.country}{a.phone ? ` • ${a.phone}` : ''}</div>
                        </div>
                        <div className="pl-2">
                          <a href="/account/me" className="text-xs px-3 py-1.5 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700">Düzenle</a>
                        </div>
                      </label>
                    </li>
                  ))}
                </ul>
                <div className="mt-4">
                  <a href="/account/me" className="inline-flex items-center gap-2 text-sm px-4 py-2 rounded-full bg-black text-white hover:bg-black/90">
                    <span className="text-lg leading-none">＋</span>
                    Yeni Adres Ekle
                  </a>
                </div>
              </div>
            )}
          </section>

          <section className="bg-white rounded-2xl p-6 shadow-lg">
            <h2 className="font-medium text-lg mb-4">Ödeme Yöntemi</h2>
            <div className="flex gap-4 text-sm">
              <label className="flex items-center gap-2">
                <input type="radio" name="pm" checked={paymentMethod==='card'} onChange={() => setPaymentMethod('card')} />
                Kredi/Banka Kartı
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" name="pm" checked={paymentMethod==='cod'} onChange={() => setPaymentMethod('cod')} />
                Kapıda Ödeme
              </label>
            </div>
            {paymentMethod === 'card' && (
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                <input className="rounded-lg px-3 py-2 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-300" placeholder="Kart üzerindeki ad" />
                <input className="rounded-lg px-3 py-2 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-300" placeholder="Kart Numarası" />
                <input className="rounded-lg px-3 py-2 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-300" placeholder="SKT (AA/YY)" />
                <input className="rounded-lg px-3 py-2 text-sm bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-gray-300" placeholder="CVV" />
                <p className="text-xs text-gray-500 md:col-span-2">Bu demo form gerçek ödeme almaz.</p>
              </div>
            )}
          </section>

          <section className="bg-white rounded-2xl p-6 shadow-lg">
            <h2 className="font-medium text-lg mb-4">Sözleşmeler</h2>
            <label className="flex items-start gap-2 text-sm text-gray-700">
              <input type="checkbox" checked={agreePreContract} onChange={(e) => setAgreePreContract(e.target.checked)} className="mt-1" />
              <span>
                Ön Bilgilendirme Formu'nu okudum ve kabul ediyorum. {" "}
                <button type="button" onClick={() => setShowPreInfo(true)} className="underline text-gray-900 hover:text-black">
                  Formu görüntüle
                </button>
              </span>
            </label>
            <label className="flex items-start gap-2 text-sm text-gray-700 mt-3">
              <input type="checkbox" checked={agreeDistanceSales} onChange={(e) => setAgreeDistanceSales(e.target.checked)} className="mt-1" />
              <span>
                Mesafeli Satış Sözleşmesi'ni okudum ve kabul ediyorum. {" "}
                <button type="button" onClick={() => setShowDistanceSales(true)} className="underline text-gray-900 hover:text-black">
                  Sözleşmeyi görüntüle
                </button>
              </span>
            </label>
          </section>
          <PreInfoModal
            open={showPreInfo}
            onClose={() => setShowPreInfo(false)}
            items={state.items}
            currency={currency}
          />
          <DistanceSalesModal
            open={showDistanceSales}
            onClose={() => setShowDistanceSales(false)}
            items={state.items}
            currency={currency}
            buyerName={buyerName}
          />
        </div>

        {/* Right: Order summary */}
        <aside className="bg-white rounded-2xl p-6 shadow-xl space-y-4 h-fit lg:sticky lg:top-8">
          <div>
            <h2 className="font-medium text-lg mb-3">Sipariş Özeti</h2>
            <ul className="text-sm text-gray-600 space-y-2">
              {state.items.map((i) => (
                <li key={i.productId} className="flex justify-between">
                  <span className="truncate pr-2">{i.title} × {i.quantity}</span>
                  <span className="text-gray-800">{formatPrice({ value: i.price.value * i.quantity, currency: i.price.currency })}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="space-y-1 text-sm pt-2">
            <div className="flex items-center justify-between">
              <span>Ara Toplam</span>
              <span className="font-medium">{formatPrice({ value: total, currency })}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Kargo ({shipping?.name})</span>
              <span className="font-medium">{formatPrice({ value: shippingFee, currency })}</span>
            </div>
          </div>
          <div className="flex items-center justify-between text-lg font-semibold pt-1">
            <span>Genel Toplam</span>
            <span>{formatPrice({ value: total + shippingFee, currency })}</span>
          </div>
          <button
            disabled={!canSubmit}
            className={`w-full rounded-xl py-3 text-sm font-medium transition ${canSubmit ? 'bg-black text-white hover:bg-black/90 active:scale-[.99]' : 'bg-gray-200 text-gray-500 cursor-not-allowed'}`}
            onClick={placeOrder}
          >
            {submitting ? 'Gönderiliyor…' : 'Ödemeyi Tamamla'}
          </button>
          {!session?.user && (
            <p className="text-xs text-gray-500">Ödeme için giriş yapmanız gerekir.</p>
          )}
        </aside>
      </div>
      <PreInfoModal
        open={showPreInfo}
        onClose={() => setShowPreInfo(false)}
        items={state.items}
        currency={currency}
        shippingFee={shippingFee}
        shippingCarrierName={shipping?.name}
      />
      <DistanceSalesModal
        open={showDistanceSales}
        onClose={() => setShowDistanceSales(false)}
        items={state.items}
        currency={currency}
        buyerName={buyerName}
        shippingFee={shippingFee}
        shippingCarrierName={shipping?.name}
      />
    </div>
  );
}
