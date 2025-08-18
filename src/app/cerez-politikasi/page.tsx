export const metadata = {
  title: "Çerez Politikası | D&N Charme",
  description: "D&N Charme web sitesinde kullanılan çerezler ve tercihlerinizi nasıl yönetebileceğiniz hakkında bilgi edinin.",
};

export default function CerezPolitikasiPage() {
  return (
    <main className="bg-white">
      {/* Hero */}
      <section className="px-4 sm:px-6 lg:px-8 pt-10">
        <div className="max-w-5xl mx-auto">
          <div className="rounded-2xl border border-gray-200 bg-gradient-to-br from-white to-gray-50 shadow-md p-6 md:p-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">Çerez Politikası</h1>
                <p className="mt-2 text-gray-600">Çerez türleri ve tercih yönetimi hakkında bilgiler.</p>
              </div>
              <span className="inline-flex items-center gap-2 text-xs text-gray-600 bg-gray-100 border border-gray-200 px-2.5 py-1 rounded-full">
                Son güncelleme: 17 Ağustos 2025
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Content with TOC */}
      <section className="px-4 sm:px-6 lg:px-8 py-8">
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6">
          {/* Desktop TOC */}
          <aside className="hidden lg:block">
            <div className="sticky top-20 rounded-xl border border-gray-200 bg-white shadow-sm p-4">
              <div className="text-xs font-semibold text-gray-700 mb-3">İçindekiler</div>
              <nav className="text-sm text-gray-700 space-y-2">
                <a className="block hover:text-black" href="#cerez-nedir">Çerez Nedir?</a>
                <a className="block hover:text-black" href="#cerez-turleri">Kullandığımız Çerez Türleri</a>
                <a className="block hover:text-black" href="#tercih-yonetimi">Çerezleri Nasıl Yönetebilirsiniz?</a>
                <a className="block hover:text-black" href="#ucuncu-taraf">Üçüncü Taraf Çerezleri</a>
                <a className="block hover:text-black" href="#degisiklikler">Çerez Politikası’nda Değişiklikler</a>
                <a className="block hover:text-black" href="#iletisim">İletişim</a>
              </nav>
            </div>
          </aside>

          {/* Mobile TOC (accordion) */}
          <div className="lg:hidden">
            <details className="rounded-xl border border-gray-200 bg-white shadow-sm">
              <summary className="list-none select-none cursor-pointer px-4 py-3 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-800">İçindekiler</span>
                <span className="ml-3 inline-block text-gray-500">+</span>
              </summary>
              <nav className="px-4 pb-4 text-sm text-gray-700 grid gap-2">
                <a className="hover:text-black" href="#cerez-nedir">Çerez Nedir?</a>
                <a className="hover:text-black" href="#cerez-turleri">Kullandığımız Çerez Türleri</a>
                <a className="hover:text-black" href="#tercih-yonetimi">Çerezleri Nasıl Yönetebilirsiniz?</a>
                <a className="hover:text-black" href="#ucuncu-taraf">Üçüncü Taraf Çerezleri</a>
                <a className="hover:text-black" href="#degisiklikler">Çerez Politikası’nda Değişiklikler</a>
                <a className="hover:text-black" href="#iletisim">İletişim</a>
              </nav>
            </details>
          </div>

          {/* Article */}
          <article className="rounded-2xl border border-gray-200 bg-white shadow-sm p-6 md:p-8">
            <div className="prose prose-sm md:prose-base max-w-none text-gray-800">
              <p>
                D&N Charme olarak web sitemizde ("Site") sizlere daha iyi bir deneyim sunmak, Site’nin
                düzgün çalışmasını sağlamak, kullanım istatistiklerini analiz etmek ve pazarlama faaliyetlerimizi
                geliştirmek amacıyla çerezler kullanıyoruz. Bu Çerez Politikası, hangi çerezleri kullandığımızı ve
                çerez tercihlerinizi nasıl yönetebileceğinizi açıklar.
              </p>

              <h2 id="cerez-nedir">Çerez Nedir?</h2>
              <p>
                Çerezler; ziyaret ettiğiniz web siteleri tarafından tarayıcınıza veya cihazınıza kaydedilen küçük metin
                dosyalarıdır. Çerezler, Site’nin sizi tanımasına, tercihlerinizi hatırlamasına ve ziyaretleriniz arasında
                süreklilik sağlamasına yardımcı olur.
              </p>

              <h2 id="cerez-turleri">Kullandığımız Çerez Türleri</h2>
              <ul>
                <li>
                  <strong>Zorunlu Çerezler:</strong> Site’nin temel işlevlerini yerine getirmesi için gerekli çerezlerdir.
                  Oturum açma, sepet yönetimi ve güvenlik gibi özellikler bu çerezler olmadan çalışmaz.
                </li>
                <li>
                  <strong>Performans ve Analitik Çerezleri:</strong> Site’nin nasıl kullanıldığını anlamamıza yardımcı olur.
                  Hangi sayfaların daha çok ziyaret edildiği, hataların tespiti ve genel performans iyileştirmeleri için
                  anonim istatistikler toplar.
                </li>
                <li>
                  <strong>İşlevsel Çerezler:</strong> Tercihlerinizi (ör. dil, bölge) hatırlayarak daha kişiselleştirilmiş bir
                  deneyim sunar.
                </li>
                <li>
                  <strong>Reklam/Targeting Çerezleri:</strong> İlgi alanlarınıza uygun içerik ve reklamlar göstermemize,
                  kampanyaların etkinliğini ölçmemize yardımcı olur.
                </li>
              </ul>

              <h2 id="tercih-yonetimi">Çerezleri Nasıl Yönetebilirsiniz?</h2>
              <p>
                Çerez tercihlerinizi tarayıcı ayarlarınıza giderek dilediğiniz zaman değiştirebilirsiniz. Çoğu tarayıcı,
                çerezleri kabul etme/etmeme, mevcut çerezleri silme veya belirli siteler için istisnalar tanımlama
                seçenekleri sunar. Ancak, zorunlu çerezleri devre dışı bırakmanız Site’nin bazı bölümlerinin
                çalışmamasına neden olabilir.
              </p>
              <p>
                Ayrıca cihazınızın işletim sistemi veya tarayıcı sağlayıcınız tarafından sunulan gizlilik denetimleri
                (örneğin İzlemeyi Önleme, Özel/Gizli Mod) üzerinden de çerez kullanımını sınırlayabilirsiniz.
              </p>
              <p>
                Site alt kısmında görünen çerez tercih yöneticisinden Analitik ve Pazarlama çerezleri için tercihleriniz
                kaydedilebilir.
              </p>

              <h2 id="ucuncu-taraf">Üçüncü Taraf Çerezleri</h2>
              <p>
                Analitik hizmet sağlayıcıları ve reklam ortaklarımız, kendi çerezlerini cihazınıza yerleştirebilir.
                Bu çerezler ilgili üçüncü tarafların gizlilik/çerez politikalarına tabidir. Üçüncü taraf çerezleri,
                örneğin trafik ölçümü, dönüşüm takibi veya kişiselleştirilmiş reklam gösterimi için kullanılabilir.
              </p>

              <h2 id="degisiklikler">Çerez Politikası’nda Değişiklikler</h2>
              <p>
                Bu Çerez Politikası’nı zaman zaman güncelleyebiliriz. Güncellenmiş sürüm Site’de yayımlandığı anda
                yürürlüğe girer. Sayfanın üst kısmındaki "Son güncelleme" tarihini kontrol ederek değişikliklerden
                haberdar olabilirsiniz.
              </p>

              <h2 id="iletisim">İletişim</h2>
              <p>
                Çerez kullanımıyla ilgili sorularınız için <a href="/bize-ulasin">Bize Ulaşın</a> sayfamızdan bizimle
                iletişime geçebilirsiniz.
              </p>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
