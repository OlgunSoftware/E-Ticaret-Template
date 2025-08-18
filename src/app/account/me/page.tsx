"use client";
import { useEffect, useState } from "react";
import { getSession, signOut } from "next-auth/react";
import { IconMapPin } from "@/components/icons";

type UiOrderItem = { product_id: number; title: string; quantity: number; unit_price: number; total_price: number };
type UiOrder = { id: number; order_number?: string; created_at: string; status: string; currency: string; total_amount: number; shipping_status_label?: string; tracking_number?: string; shipping_carrier?: string; items: UiOrderItem[] };

export default function AccountMe() {
  const [user, setUser] = useState<any | null>(null);
  const [checking, setChecking] = useState(true);
  const [editing, setEditing] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [orders, setOrders] = useState<UiOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  // Address state
  const [addresses, setAddresses] = useState<any[]>([]);
  const [addrLoading, setAddrLoading] = useState(false);
  const [addrError, setAddrError] = useState<string | null>(null);
  const [addrFormOpen, setAddrFormOpen] = useState(false);
  const [addrEditing, setAddrEditing] = useState<any | null>(null);
  const emptyAddr = { label: '', street: '', city: '', state: '', postal_code: '', country: 'Türkiye', phone: '', is_default: false };
  const [addrForm, setAddrForm] = useState<any>(emptyAddr);

  // Format Turkish phone number as: 0 5xx xxx xx xx (or area codes similarly)
  function formatTRPhone(input: string): string {
    if (!input) return '';
    let digits = String(input).replace(/\D/g, '');
    // Normalize country code variants to national format
    if (digits.startsWith('90')) digits = digits.slice(2);
    if (digits.startsWith('0')) digits = digits.slice(1);
    // Limit to 10 national digits
    digits = digits.slice(0, 10);
    if (digits.length === 0) return '';
    const g1 = digits.slice(0, 3);
    const g2 = digits.slice(3, 6);
    const g3 = digits.slice(6, 8);
    const g4 = digits.slice(8, 10);
    const rest = [g1, g2, g3, g4].filter(Boolean).join(' ');
    return `0 ${rest}`.trim();
  }

  useEffect(() => {
    (async () => {
      const session = await getSession();
      // next-auth session.user shape is generic; cast to any to read custom fields from our JWT
      const u = (session?.user as any) ?? null;
      setUser(u);
      // derive first/last name from available fields: prefer explicit first_name/last_name, fall back to name
      setFirstName(u?.first_name ?? (u?.name ? String(u.name).split(' ')[0] : ''));
      setLastName(u?.last_name ?? (u?.name ? String(u.name).split(' ').slice(1).join(' ') : ''));
      // Load addresses and orders
      if (u) {
        await loadAddresses();
        await loadOrders();
      }
  async function loadOrders() {
    try {
      setOrdersLoading(true); setOrdersError(null);
      const res = await fetch('/api/orders?status=active', { credentials: 'include' });
      const data = await res.json().catch(() => []);
      if (!res.ok) {
        setOrdersError(data?.error || 'Siparişler yüklenemedi');
        setOrders([]);
        return;
      }
      setOrders(Array.isArray(data) ? data : []);
    } catch {
      setOrdersError('Bağlantı hatası');
      setOrders([]);
    } finally {
      setOrdersLoading(false);
    }
  }
  setChecking(false);
    })();
  }, []);

  async function loadAddresses() {
    try {
      setAddrLoading(true); setAddrError(null);
      const res = await fetch('/api/addresses', { credentials: 'include' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setAddrError(data?.error || 'Adresler yüklenemedi');
        setAddresses([]);
      } else {
        const list = await res.json();
        const mapped = (Array.isArray(list) ? list : []).map((a: any) => ({
          ...a,
          phone: a?.phone ? formatTRPhone(a.phone) : a?.phone,
        }));
        setAddresses(mapped);
      }
    } catch (e) {
      setAddrError('Bağlantı hatası');
    } finally {
      setAddrLoading(false);
    }
  }

  function openAddForm() { setAddrEditing(null); setAddrForm(emptyAddr); setAddrFormOpen(true); }
  function openEditForm(a: any) { setAddrEditing(a); setAddrForm({ ...emptyAddr, ...a }); setAddrFormOpen(true); }
  function closeAddrForm() { setAddrFormOpen(false); setAddrEditing(null); }

  async function saveAddress(e: React.FormEvent) {
    e.preventDefault();
  const payload = { ...addrForm, phone: addrForm.phone ? formatTRPhone(addrForm.phone) : '' };
    const method = addrEditing ? 'PUT' : 'POST';
    const url = addrEditing ? `/api/addresses/${addrEditing.id}` : '/api/addresses';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify(payload) });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setMessage(data?.error || 'Adres kaydedilemedi');
      return;
    }
    await loadAddresses();
    closeAddrForm();
    setMessage('Adres kaydedildi'); setTimeout(() => setMessage(null), 2500);
  }

  async function deleteAddress(id: number) {
    if (!confirm('Bu adresi silmek istediğinize emin misiniz?')) return;
    const res = await fetch(`/api/addresses/${id}`, { method: 'DELETE', credentials: 'include' });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setMessage(data?.error || 'Adres silinemedi');
      return;
    }
    await loadAddresses();
    setMessage('Adres silindi'); setTimeout(() => setMessage(null), 2000);
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12">
        <div className="text-center text-gray-600">Yükleniyor…</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12">
        <div className="text-center">
          <h3 className="text-2xl font-semibold">Giriş yapılmamış</h3>
          <p className="text-gray-600 mt-2">Lütfen hesabınıza giriş yapın veya yeni hesap oluşturun.</p>
        </div>
      </div>
    );
  }

  function initials(name = '', surname = '') {
    return ((name[0] || '') + (surname[0] || '')).toUpperCase();
  }

  function onSaveProfile() {
    // Şimdilik sadece local state güncelleniyor; backend endpoint'iniz varsa burada çağırın.
    setUser({ ...user, first_name: firstName, last_name: lastName });
    setEditing(false);
    setMessage('Profil bilgileriniz güncellendi (yerel)');
    setTimeout(() => setMessage(null), 3500);
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-2xl shadow-lg">
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-pink-200 to-yellow-200 flex items-center justify-center text-xl font-semibold text-gray-800">
                  {initials(user.first_name, user.last_name)}
                </div>
                <div>
                  <h3 className="text-lg font-semibold">{user.first_name} {user.last_name}</h3>
                  <p className="text-sm text-gray-500">{user.email}</p>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <div className="text-sm text-gray-600">Oturum süresi</div>
                <div className="text-sm font-medium">60 dakika</div>
                <div className="mt-4 flex flex-col gap-2">
                  {!editing ? (
                    <button onClick={() => setEditing(true)} className="w-full px-4 py-2 bg-black text-white rounded-md">Profil Düzenle</button>
                  ) : (
                    <>
                      <input value={firstName} onChange={e => setFirstName(e.target.value)} className="px-3 py-2 rounded-md shadow-sm border-none" placeholder="Ad" />
                      <input value={lastName} onChange={e => setLastName(e.target.value)} className="px-3 py-2 rounded-md shadow-sm border-none" placeholder="Soyad" />
                      <div className="flex gap-2">
                        <button onClick={onSaveProfile} className="flex-1 px-4 py-2 bg-green-600 text-white rounded-md">Kaydet</button>
                        <button onClick={() => setEditing(false)} className="flex-1 px-4 py-2 bg-gray-200 rounded-md">İptal</button>
                      </div>
                    </>
                  )}
                  <button onClick={() => signOut({ callbackUrl: '/' })} className="w-full px-4 py-2 rounded-md shadow-sm bg-white text-red-600 hover:bg-gray-50 transition-colors">Çıkış Yap</button>
                </div>
                {message && <div className="mt-3 text-sm text-green-600">{message}</div>}
              </div>
            </div>

            
          </div>

          {/* Main: Orders & Settings */}
          <div className="lg:col-span-2">
            <div className="bg-white p-6 rounded-2xl shadow mb-6">
              <h3 className="text-lg font-semibold mb-4">Aktif Siparişler</h3>
              {ordersLoading ? (
                <div className="text-sm text-gray-500">Yükleniyor…</div>
              ) : ordersError ? (
                <div className="text-sm text-red-600">{ordersError}</div>
              ) : orders.length === 0 ? (
                <div className="text-gray-600">Aktif sipariş bulunmuyor.</div>
              ) : (
                <div className="space-y-4">
                  {orders.map(order => (
                    <div key={order.id} className="p-4 rounded-lg shadow-sm bg-white">
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-gray-500">{order.order_number ? `#${order.order_number}` : `#${order.id}`} • {new Date(order.created_at).toLocaleDateString()}</div>
                        <div className="text-sm font-medium capitalize">{order.shipping_status_label || order.status}</div>
                      </div>
                      <div className="mt-1 text-xs text-gray-500">
                        Kargo Takip No:{' '}
                        {order.tracking_number ? (
                          <>
                            <span className="font-mono text-gray-800">{order.tracking_number}</span>
                            {order.shipping_carrier && (
                              <span className="text-gray-600">{' '}• {order.shipping_carrier}</span>
                            )}
                          </>
                        ) : (
                          <span className="text-gray-400 italic">Kargoya verilmedi</span>
                        )}
                      </div>
                      <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="md:col-span-2">
                          {order.items.map((it) => (
                            <div key={`${order.id}-${it.product_id}`} className="flex items-center justify-between text-sm py-1">
                              <div>{it.title} <span className="text-gray-400">x{it.quantity}</span></div>
                              <div className="font-medium">{it.total_price.toFixed(2)} {order.currency}</div>
                            </div>
                          ))}
                        </div>
                        <div className="md:col-span-1 text-right">
                          <div className="text-sm text-gray-500">Toplam</div>
                          <div className="font-semibold text-lg">{order.total_amount.toFixed(2)} {order.currency}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white p-6 rounded-2xl shadow">
              <h3 className="text-lg font-semibold mb-4">Hesap Ayarları</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <PasswordSection />
                <div className="p-4 rounded-lg shadow-sm bg-white">
                  <h4 className="font-medium">Adresler</h4>
                  <p className="text-sm text-gray-500 mt-2">Kargo adreslerinizi yönetin.</p>
                  <div className="mt-4">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm text-gray-600">Kayıtlı adresleriniz</span>
                      <button onClick={openAddForm} className="px-3 py-1.5 rounded-md bg-black text-white text-sm">Yeni Adres</button>
                    </div>
                    <div className="space-y-3">
                      {addrLoading ? (
                        <div className="text-sm text-gray-500">Yükleniyor...</div>
                      ) : addresses.length === 0 ? (
                        <div className="text-sm text-gray-500">Henüz adres eklenmemiş.</div>
                      ) : (
                        addresses.map((a: any) => (
                          <div key={a.id} className="rounded-2xl bg-white shadow-md p-5 ring-1 ring-gray-100">
                            <div className="flex items-start justify-between gap-4">
                              <div className="flex items-start gap-3">
                                <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                                  <IconMapPin className="w-5 h-5 text-gray-500" />
                                </div>
                                <div className="space-y-1.5">
                                  <div className="flex items-center gap-2">
                                    <div className="font-semibold text-gray-900 text-sm sm:text-base">{a.label || 'Adres'}</div>
                                    {a.is_default && (
                                      <span className="inline-flex items-center px-2 py-0.5 text-[11px] rounded-full bg-green-100 text-green-700">Varsayılan</span>
                                    )}
                                  </div>
                                  {/* İlçe, İl pili */}
                                  <div className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 text-xs font-medium">
                                    {(a.state || '').trim()}
                                    {a.state && a.city ? ', ' : ''}
                                    {(a.city || '').trim()}
                                  </div>
                                  {/* Adres açıklaması satırı */}
                                  <div className="text-sm text-gray-700">
                                    <span className="text-gray-500">Adres açıklaması:</span> {a.street}
                                  </div>
                                  {/* Meta bilgi satırı */}
                                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-700">
                                    {(a.postal_code || a.country) && (
                                      <span className="inline-flex items-center gap-1">
                                        <span className="text-gray-500">PK:</span>
                                        <span>{(a.postal_code || '').toString()} {a.country ? `• ${a.country}` : ''}</span>
                                      </span>
                                    )}
                                    {a.phone && (
                                      <span className="inline-flex items-center gap-1">
                                        <svg viewBox="0 0 24 24" className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                          <path d="M22 16.92v2a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.08 4.18 2 2 0 0 1 4.06 2h2a2 2 0 0 1 2 1.72c.09.66.23 1.3.41 1.92a2 2 0 0 1-.45 2.11L7.1 8.9a16 16 0 0 0 6 6l1.15-1.15a2 2 0 0 1 2.11-.45c.62.18 1.26.32 1.92.41A2 2 0 0 1 22 16.92z" />
                                        </svg>
                                        <span>{a.phone}</span>
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="flex flex-col sm:flex-row gap-2">
                                {!a.is_default && (
                                  <button onClick={() => openEditForm({ ...a, is_default: true })} className="px-3 py-1.5 text-xs rounded-md bg-white ring-1 ring-gray-200 hover:bg-gray-50">Varsayılan Yap</button>
                                )}
                                <button onClick={() => openEditForm(a)} className="px-3 py-1.5 text-xs rounded-md bg-white ring-1 ring-gray-200 hover:bg-gray-50">Düzenle</button>
                                <button onClick={() => deleteAddress(a.id)} className="px-3 py-1.5 text-xs rounded-md bg-white ring-1 ring-gray-200 hover:bg-red-50 text-red-600">Sil</button>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>

                    {addrFormOpen && (
                      <form onSubmit={saveAddress} className="mt-4 p-4 rounded-md bg-white shadow border border-gray-100">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <input value={addrForm.label} onChange={e => setAddrForm((s: any) => ({ ...s, label: e.target.value }))} placeholder="Adres etiketi" className="px-3 py-2 rounded-md bg-gray-50 shadow-inner border-none" />
                          <input value={addrForm.phone} onChange={e => setAddrForm((s: any) => ({ ...s, phone: formatTRPhone(e.target.value) }))} placeholder="Telefon" className="px-3 py-2 rounded-md bg-gray-50 shadow-inner border-none" />
                          <input value={addrForm.street} onChange={e => setAddrForm((s: any) => ({ ...s, street: e.target.value }))} placeholder="Adres satırı" className="px-3 py-2 rounded-md bg-gray-50 shadow-inner border-none md:col-span-2" required />
                          <input value={addrForm.city} onChange={e => setAddrForm((s: any) => ({ ...s, city: e.target.value }))} placeholder="İl" className="px-3 py-2 rounded-md bg-gray-50 shadow-inner border-none" required />
                          <input value={addrForm.state} onChange={e => setAddrForm((s: any) => ({ ...s, state: e.target.value }))} placeholder="İlçe" className="px-3 py-2 rounded-md bg-gray-50 shadow-inner border-none" required />
                          <input value={addrForm.postal_code} onChange={e => setAddrForm((s: any) => ({ ...s, postal_code: e.target.value }))} placeholder="Posta Kodu" className="px-3 py-2 rounded-md bg-gray-50 shadow-inner border-none" />
                          <input value={addrForm.country} onChange={e => setAddrForm((s: any) => ({ ...s, country: e.target.value }))} placeholder="Ülke" className="px-3 py-2 rounded-md bg-gray-50 shadow-inner border-none" required />
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <label className="flex items-center gap-2 text-sm text-gray-700">
                            <input type="checkbox" checked={!!addrForm.is_default} onChange={e => setAddrForm((s: any) => ({ ...s, is_default: e.target.checked }))} />
                            Varsayılan adres yap
                          </label>
                          <div className="flex gap-2">
                            <button type="button" onClick={closeAddrForm} className="px-3 py-2 rounded bg-gray-100 hover:bg-gray-200">İptal</button>
                            <button type="submit" className="px-3 py-2 rounded bg-black text-white">Kaydet</button>
                          </div>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function PasswordSection() {
  const [open, setOpen] = useState(false);
  const [cur, setCur] = useState('');
  const [pwd, setPwd] = useState('');
  const [pwd2, setPwd2] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null); setMsg(null);
    if (!cur || !pwd || !pwd2) { setErr('Tüm alanları doldurun'); return; }
    if (pwd !== pwd2) { setErr('Parolalar eşleşmiyor'); return; }
    if (pwd.length < 6) { setErr('Yeni parola en az 6 karakter olmalı'); return; }
    setLoading(true);
    try {
      const res = await fetch('/api/account/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ current_password: cur, new_password: pwd })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        setErr(data?.error || 'Parola değiştirilemedi');
      } else {
        setMsg('Parolanız güncellendi');
        setCur(''); setPwd(''); setPwd2(''); setOpen(false);
        setTimeout(() => setMsg(null), 3000);
      }
    } catch {
      setErr('Bağlantı hatası');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 rounded-lg shadow-sm bg-white">
      <h4 className="font-medium">Parola</h4>
      {!open ? (
        <div className="mt-3">
          <button onClick={() => setOpen(true)} className="px-4 py-2 bg-black text-white rounded-md">Parolayı Değiştir</button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-3 space-y-2">
          <input value={cur} onChange={e => setCur(e.target.value)} type="password" placeholder="Mevcut parola" className="w-full px-3 py-2 rounded-md bg-gray-50 shadow-inner border-none" />
          <input value={pwd} onChange={e => setPwd(e.target.value)} type="password" placeholder="Yeni parola" className="w-full px-3 py-2 rounded-md bg-gray-50 shadow-inner border-none" />
          <input value={pwd2} onChange={e => setPwd2(e.target.value)} type="password" placeholder="Yeni parola (tekrar)" className="w-full px-3 py-2 rounded-md bg-gray-50 shadow-inner border-none" />
          {err && <div className="text-sm text-red-600">{err}</div>}
          {msg && <div className="text-sm text-green-600">{msg}</div>}
          <div className="flex gap-2 justify-end">
            <button type="button" onClick={() => { setOpen(false); setErr(null); setMsg(null); }} className="px-3 py-2 rounded bg-gray-100 hover:bg-gray-200">İptal</button>
            <button type="submit" disabled={loading} className="px-3 py-2 rounded bg-black text-white">{loading ? 'Kaydediliyor...' : 'Kaydet'}</button>
          </div>
        </form>
      )}
    </div>
  );
}
