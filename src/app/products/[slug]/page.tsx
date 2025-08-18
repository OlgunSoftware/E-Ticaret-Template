"use client";
import { useState, useEffect } from "react";

// Yorum yapan kullanıcı bilgisi kartı
function ReviewUserInfo({ userId }: { userId: string }) {
  const [user, setUser] = useState<{ first_name?: string; last_name?: string; avatar?: string } | null>(null);
  useEffect(() => {
    if (!userId) return;
    fetch(`/api/users/${userId}`)
      .then(res => res.ok ? res.json() : null)
      .then(data => setUser(data))
      .catch(() => setUser(null));
  }, [userId]);
  return (
    <span className="flex items-center gap-2 text-xs text-gray-500">
      {user?.avatar && <img src={user.avatar} alt={user?.first_name || "Kullanıcı"} className="w-5 h-5 rounded-full" />}
      {user ? `${user.first_name || ""} ${user.last_name || ""}`.trim() || "Anonim" : "Anonim"}
    </span>
  );
}

// Ürün görselleri galerisi
function ImageGallery({ images, title }: { images: string[]; title: string }) {
  const [selectedImage, setSelectedImage] = useState(0);
  return (
    <div className="space-y-4">
  <div className="relative aspect-square w-5/6 max-w-lg mx-auto overflow-hidden rounded-2xl bg-gray-100">
        <img
          src={images[selectedImage] || "/images/placeholder.svg"}
          alt={title}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 overflow-x-auto">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setSelectedImage(i)}
              className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-all ${
                selectedImage === i ? "border-black" : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <img src={img} alt={`${title} ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// Yıldız puanlama
function StarRating({ rating, reviewCount, size = "sm" }: { rating: number; reviewCount: number; size?: "sm" | "lg" }) {
  const starSize = size === "lg" ? "w-5 h-5" : "w-4 h-4";
  // Clamp rating to [0,5]
  const r = Math.max(0, Math.min(5, rating));
  return (
    <div className="flex items-center gap-2">
      <div className="relative flex">
        {[0,1,2,3,4].map(i => {
          const fill = Math.max(0, Math.min(1, r - i)); // 0..1 per star
          return (
            <div key={i} className="relative">
              {/* empty star */}
              <svg className={`${starSize} text-gray-300`} viewBox="0 0 20 20">
                <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
              </svg>
              {/* filled portion */}
              {fill > 0 && (
                <div className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
                  <svg className={`${starSize} text-yellow-400 fill-current`} viewBox="0 0 20 20">
                    <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
                  </svg>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <span className={`${size === "lg" ? "text-sm" : "text-xs"} text-gray-600`}>
        {r.toFixed(1)} ({reviewCount} değerlendirme)
      </span>
    </div>
  );
}

// Adet seçici
function QuantitySelector({ quantity, onQuantityChange, maxStock }: { quantity: number; onQuantityChange: (q: number) => void; maxStock: number }) {
  const inc = () => quantity < maxStock && onQuantityChange(quantity + 1);
  const dec = () => quantity > 1 && onQuantityChange(quantity - 1);
  return (
    <div className="flex items-center border border-gray-300 rounded-lg">
      <button
        onClick={dec}
        disabled={quantity <= 1}
        className="px-4 py-2 text-gray-600 hover:text-black disabled:opacity-50 disabled:cursor-not-allowed"
      >-</button>
      <input
        type="number"
        min={1}
        max={maxStock}
        value={quantity}
        onChange={e => {
          const val = Math.max(1, Math.min(maxStock, Number(e.target.value)));
          onQuantityChange(val);
        }}
        className="w-12 text-center border-none focus:ring-0"
      />
      <button
        onClick={inc}
        disabled={quantity >= maxStock}
        className="px-4 py-2 text-gray-600 hover:text-black disabled:opacity-50 disabled:cursor-not-allowed"
      >+</button>
    </div>
  );
}

// removed unused server-only imports
import { formatPrice } from "@/lib/format";
import { useCart } from "@/store/cart";
import { useSession } from "next-auth/react";

// Review submission form (client-side)
function ReviewForm({ productId, onAdded }: { productId: number; onAdded?: (review: any) => void }) {
  const { data: session } = useSession();
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!session) {
      setMessage('Lütfen giriş yapın.');
      return;
    }
    setLoading(true);
    setMessage(null);
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ product_id: productId, rating, title, body })
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setMessage(data?.error || 'Gönderirken hata oluştu');
      } else {
        const data = await res.json().catch(() => ({}));
        const review = data?.review ?? null;
        setMessage('Değerlendirmeniz yayınlandı. Teşekkürler!');
        // Optimistic: parent'e haber ver
        if (review && onAdded) onAdded(review);
        setTitle(''); setBody(''); setRating(5);
      }
    } catch (err) {
      setMessage('İstek gönderilemedi');
    } finally {
      setLoading(false);
    }
  }

  if (!session) return null;

  return (
    <form onSubmit={submitReview} className="mt-6 bg-white rounded-2xl p-6 shadow-lg">
      <h4 className="font-semibold mb-3 text-lg">Değerlendirmenizi paylaşın</h4>
      <div className="flex items-center gap-3 mb-3">
        <label className="text-sm">Puan:</label>
        <select
          value={rating}
          onChange={e => setRating(Number(e.target.value))}
          className="px-4 py-2 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-amber-300 shadow-sm"
        >
          {[5,4,3,2,1].map(v => <option key={v} value={v}>{v} ★</option>)}
        </select>
      </div>
      <input
        placeholder="Başlık (isteğe bağlı)"
        value={title}
        onChange={e => setTitle(e.target.value)}
        className="w-full mb-3 px-4 py-3 rounded-lg bg-gray-50 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-300 shadow-sm"
      />
      <textarea
        placeholder="Yorumunuz"
        value={body}
        onChange={e => setBody(e.target.value)}
        rows={4}
        className="w-full mb-4 px-4 py-3 rounded-lg bg-gray-50 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-300 shadow-sm"
      />
      {message && <div className="text-sm text-gray-600 mb-3">{message}</div>}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center bg-black text-white px-5 py-2 rounded-lg shadow-md hover:shadow-lg transition-shadow disabled:opacity-60"
        >
          {loading ? 'Gönderiliyor...' : 'Gönder'}
        </button>
        <span className="text-sm text-gray-500">Değerlendirmeniz hemen görünür.</span>
      </div>
    </form>
  );
}
export default function ProductPage() {
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [selectedTab, setSelectedTab] = useState<"description" | "reviews" | "shipping">("description");
  const [starFilter, setStarFilter] = useState<number | null>(null);
  const { add } = useCart();
  const { data: session } = useSession();

  // DB'den ürünü getir
  const [product, setProduct] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFoundState, setNotFoundState] = useState(false);
  useEffect(() => {
    (async () => {
      setLoading(true);
      setNotFoundState(false);
      const slug = window.location.pathname.split("/").pop();
      try {
        const res = await fetch(`/api/products/${slug}`);
        if (!res.ok) {
          console.log("API hata:", res.status);
          setProduct(null);
          setNotFoundState(true);
          setLoading(false);
          return;
        }
        const data = await res.json();
        setProduct(data);
        setLoading(false);
        // check favorite state for this product (auth optional)
        try {
          const pid = Number(data?.id);
          if (!Number.isNaN(pid)) {
            const favRes = await fetch(`/api/favorites/product/${pid}`, { credentials: 'include' });
            if (favRes.ok) {
              const favData = await favRes.json();
              setIsFavorite(!!favData?.favorited);
            }
          }
        } catch {}
      } catch (err) {
        console.log("Fetch hata:", err);
        setProduct(null);
        setNotFoundState(true);
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="animate-pulse grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="aspect-square w-5/6 max-w-lg mx-auto rounded-2xl bg-gray-100" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 bg-gray-100 rounded" />
            <div className="h-5 w-1/3 bg-gray-100 rounded" />
            <div className="h-10 w-1/2 bg-gray-100 rounded" />
            <div className="h-28 w-full bg-gray-100 rounded" />
          </div>
        </div>
      </div>
    );
  }

  if (notFoundState || !product) {
    // Ekranda hata mesajı, sadece gerçekten bulunamadığında
    return (
      <div style={{ padding: 40, textAlign: "center", color: "red" }}>
        <h2>Ürün bulunamadı!</h2>
        <p>İlgili slug ile ürün veritabanında yok veya çekilemedi.</p>
      </div>
    );
  }

  const isInStock = (product.stock || 0) > 0;
  const reviewsArr = Array.isArray(product.reviews) ? product.reviews : [];
  const reviewCount = reviewsArr.length;
  const rating = reviewCount > 0
    ? reviewsArr.reduce((acc: number, r: any) => acc + (r.rating || 0), 0) / reviewCount
    : 0;

  const filteredReviews = (product.reviews || []).filter((r: any) => (starFilter ? r.rating >= starFilter : true));

  const tabs = [
    { id: "description", label: "Açıklama" },
    { id: "reviews", label: "Değerlendirmeler" },
    { id: "shipping", label: "Kargo Bilgileri" }
  ] as const;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <ImageGallery images={product.images} title={product.title} />
          </div>
          <div className="space-y-6">
            <nav className="text-sm text-gray-500">
              <span>Ana Sayfa</span> / <span>Ürünler</span> / <span className="text-gray-900">{product.title}</span>
            </nav>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-3">{product.title}</h1>
              <StarRating rating={rating} reviewCount={reviewCount} size="lg" />
            </div>
            <div className="flex items-center gap-4">
              <span className="text-3xl font-bold text-black">{formatPrice(product.price)}</span>
              {product.price.compare_at && product.price.compare_at > product.price.value && (
                <>
                  <span className="text-xl text-gray-500 line-through">
                    {formatPrice({ value: product.price.compare_at, currency: product.price.currency })}
                  </span>
                  <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-semibold">
                    %{Math.round(((product.price.compare_at - product.price.value) / product.price.compare_at) * 100)} İndirim
                  </span>
                </>
              )}
            </div>
            <div className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${isInStock ? "bg-green-500" : "bg-red-500"}`} />
              <span className={`font-medium ${isInStock ? "text-green-600" : "text-red-600"}`}>
                {isInStock ? `Stokta var (${product.stock} adet)` : "Stokta yok"}
              </span>
            </div>
            {product.description && (
              <div className="prose prose-gray">
                <p className="text-gray-700 leading-relaxed">{product.description}</p>
              </div>
            )}
            {isInStock ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="font-medium">Adet:</span>
                  <QuantitySelector
                    quantity={quantity}
                    onQuantityChange={setQuantity}
                    maxStock={product.stock || 1}
                  />
                </div>
                <div className="flex gap-4">
                      <button
                      onClick={() => add({ product: { id: product.id, title: product.title, price: product.price, image: product.images[0] }, quantity })}
                      className="flex-1 bg-black text-white py-4 px-6 rounded-xl font-semibold hover:bg-gray-800 transition-colors transform hover:scale-[1.02] shadow-lg cursor-pointer"
                    >
                      Sepete Ekle - {formatPrice({ value: product.price.value * quantity, currency: product.price.currency })}
                    </button>
                  <button
        onClick={async () => {
                      const next = !isFavorite;
                      setIsFavorite(next);
                      try {
                        const pid = Number(product.id);
                        if (Number.isNaN(pid)) return;
                        if (next) {
                          const res = await fetch('/api/favorites', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            credentials: 'include',
                            body: JSON.stringify({ product_id: pid })
                          });
          if (res.status === 401) { window.location.href = '/account'; return; }
          if (!res.ok) throw new Error();
                        } else {
                          const res = await fetch(`/api/favorites/product/${pid}`, { method: 'DELETE', credentials: 'include' });
          if (res.status === 401) { window.location.href = '/account'; return; }
          if (!res.ok) throw new Error();
                        }
                      } catch {
                        setIsFavorite((v) => !v);
                      }
                    }}
                    className={`px-4 py-4 rounded-xl border-2 transition-all hover:scale-105 ${
                      isFavorite
                        ? "bg-red-50 border-red-500 text-red-500"
                        : "bg-white border-gray-300 text-gray-600 hover:border-red-500 hover:text-red-500"
                    }`}
                    aria-label="Favori"
                  >
                    <svg
                      className="w-6 h-6"
                      fill={isFavorite ? "currentColor" : "none"}
                      stroke="currentColor"
                      strokeWidth="1.5"
                      viewBox="0 0 24 24"
                    >
                      <path d="M21 8.5c0-2.485-2.239-4.5-5-4.5-1.664 0-3.13.746-4 1.951C11.13 4.746 9.664 4 8 4 5.239 4 3 6.015 3 8.5c0 3.5 3 5.5 9 11.5 6-6 9-8 9-11.5z" />
                    </svg>
                  </button>
                </div>
              </div>
            ) : (
              <button
                disabled
                className="w-full bg-gray-200 text-gray-500 py-4 px-6 rounded-xl font-semibold cursor-not-allowed"
              >
                Stokta Yok
              </button>
            )}
            {/* Product features section removed as requested */}
          </div>
        </div>

        <div className="mt-16">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm ${
                    selectedTab === tab.id
                      ? "border-black text-black"
                      : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="py-8">
            {selectedTab === "description" && (
              <div className="prose prose-gray max-w-none">
                <h3>Ürün Detayları</h3>
                <p>{product.description}</p>
                {product.tags && product.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {product.tags.map((tag: string) => (
                      <span key={tag} className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
            {selectedTab === "reviews" && (
              <div className="py-12">
                {product.reviews && product.reviews.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-4">
                      {filteredReviews.length > 0 ? (
                        filteredReviews.map((review: any) => (
                          <div key={review.id} className="bg-white rounded-xl shadow p-6 border border-gray-100">
                            <div className="flex items-center gap-3 mb-2">
                              <span className="text-yellow-400 text-base">★</span>
                              <span className="font-semibold text-gray-900 text-base">{review.rating}</span>
                              <span className="text-gray-700 font-medium text-sm truncate">{review.title}</span>
                              <span className="ml-auto text-xs text-gray-400">{new Date(review.created_at).toLocaleDateString()}</span>
                            </div>
                            <div className="flex items-center gap-2 mb-2">
                              {review.user_id ? (
                                <ReviewUserInfo userId={String(review.user_id)} />
                              ) : (
                                <span className="text-xs text-gray-400">Anonim</span>
                              )}
                            </div>
                            <div className="mt-2">
                              <p className="text-gray-700 text-sm leading-relaxed">{review.body}</p>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-8 text-center text-gray-600">
                          <p className="mb-3 font-medium">Bu kriterde değerlendirme bulunamadı.</p>
                          <button onClick={() => setStarFilter(null)} className="px-4 py-2 bg-black text-white rounded-md">Filtreyi Temizle</button>
                        </div>
                      )}

                      {/* Review form (inside left column) */}
                      <div className="mt-6">
                        {session?.user ? (
                          <ReviewForm
                            productId={product.id}
                            onAdded={(r: any) => {
                              setProduct((prev: any) => {
                                if (!prev) return prev;
                                const list = Array.isArray(prev.reviews) ? prev.reviews.slice() : [];
                                // En üste ekle
                                return { ...prev, reviews: [r, ...list] };
                              });
                            }}
                          />
                        ) : (
                          <div className="mt-4 text-center text-sm text-gray-600">
                            Yorum yapmak için <a href="/account" className="text-black underline">giriş yapın</a> veya hesap oluşturun.
                          </div>
                        )}
                      </div>
                    </div>
                    <aside className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                      <h4 className="font-semibold mb-3">Değerlendirmeleri Filtrele</h4>
                      <div className="space-y-2">
                        {[5,4,3,2,1].map(s => (
                          <button
                            key={s}
                            onClick={() => setStarFilter(prev => prev === s ? null : s)}
                            className={`w-full text-left px-3 py-2 rounded-md transition-colors ${starFilter === s ? 'bg-black text-white' : 'bg-white text-gray-800 hover:bg-gray-100'}`}
                          >
                            <span className="mr-2">{s} ★ ve üzeri</span>
                          </button>
                        ))}
                        <button onClick={() => setStarFilter(null)} className="mt-3 text-sm text-gray-600 underline">Temizle</button>
                      </div>
                    </aside>
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <h3 className="text-xl font-semibold mb-2">Henüz değerlendirme yok</h3>
                    <p className="text-gray-600">Bu ürün için ilk değerlendirmeyi siz yapın!</p>
                    {session?.user ? (
                      <div className="mt-6 max-w-xl mx-auto">
                        <ReviewForm
                          productId={product.id}
                          onAdded={(r: any) => {
                            setProduct((prev: any) => {
                              if (!prev) return prev;
                              const list = Array.isArray(prev.reviews) ? prev.reviews.slice() : [];
                              return { ...prev, reviews: [r, ...list] };
                            });
                          }}
                        />
                      </div>
                    ) : (
                      <div className="mt-4 text-sm text-gray-600">
                        Yorum yapmak için <a href="/account" className="text-black underline">giriş yapın</a> veya hesap oluşturun.
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
            {selectedTab === "shipping" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-semibold mb-4">Kargo Seçenekleri</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• Standart Kargo: 2-4 iş günü</li>
                    <li>• Hızlı Kargo: 1-2 iş günü</li>
                    <li>• Aynı Gün Teslimat: İstanbul içi</li>
                  </ul>
                </div>
                <div>
                  <h3 className="font-semibold mb-4">İade Koşulları</h3>
                  <ul className="space-y-2 text-gray-700">
                    <li>• 14 gün içinde ücretsiz iade</li>
                    <li>• Orijinal ambalajında olmalı</li>
                    <li>• Kullanılmamış durumda</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
    )
  }

// Fazladan export default kaldırıldı


