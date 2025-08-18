export const metadata = {
  title: "Gizlilik Politikası | D&N Charme",
  description: "Kişisel verilerinizin korunmasına ilişkin KVKK kapsamındaki gizlilik politikamız.",
};

export default function GizlilikPolitikasiPage() {
  return (
    <main className="bg-white">
      {/* Hero */}
      <section className="px-4 sm:px-6 lg:px-8 pt-10">
        <div className="max-w-5xl mx-auto">
          <div className="rounded-2xl border border-gray-200 bg-gradient-to-br from-white to-gray-50 shadow-md p-6 md:p-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl md:text-3xl font-semibold text-gray-900">Gizlilik Politikası</h1>
                <p className="mt-2 text-gray-600">KVKK kapsamında verilerinizin işlenmesi ve haklarınız.</p>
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
          {/* TOC */}
          <aside className="hidden lg:block">
            <div className="sticky top-20 rounded-xl border border-gray-200 bg-white shadow-sm p-4">
              <div className="text-xs font-semibold text-gray-700 mb-3">İçindekiler</div>
              <nav className="text-sm text-gray-700 space-y-2">
                <a className="block hover:text-black" href="#toplanan-kisisel-veriler">Toplanan Kişisel Veriler</a>
                <a className="block hover:text-black" href="#isleme-amaclari">İşleme Amaçları</a>
                <a className="block hover:text-black" href="#toplama-yontemi-ve-hukuki-sebep">Toplama Yöntemi ve Hukuki Sebep</a>
                <a className="block hover:text-black" href="#veri-aktarimlari">Veri Aktarımları</a>
                <a className="block hover:text-black" href="#veri-saklama-sureleri">Veri Saklama Süreleri</a>
                <a className="block hover:text-black" href="#ilgili-kisi-haklari">İlgili Kişi Hakları</a>
                <a className="block hover:text-black" href="#cerezler-ve-tercihler">Çerezler ve Tercihler</a>
                <a className="block hover:text-black" href="#guvenlik">Güvenlik</a>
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
                <a className="hover:text-black" href="#toplanan-kisisel-veriler">Toplanan Kişisel Veriler</a>
                <a className="hover:text-black" href="#isleme-amaclari">İşleme Amaçları</a>
                <a className="hover:text-black" href="#toplama-yontemi-ve-hukuki-sebep">Toplama Yöntemi ve Hukuki Sebep</a>
                <a className="hover:text-black" href="#veri-aktarimlari">Veri Aktarımları</a>
                <a className="hover:text-black" href="#veri-saklama-sureleri">Veri Saklama Süreleri</a>
                <a className="hover:text-black" href="#ilgili-kisi-haklari">İlgili Kişi Hakları</a>
                <a className="hover:text-black" href="#cerezler-ve-tercihler">Çerezler ve Tercihler</a>
                <a className="hover:text-black" href="#guvenlik">Güvenlik</a>
                <a className="hover:text-black" href="#iletisim">İletişim</a>
              </nav>
            </details>
          </div>

          {/* Article */}
          <article className="rounded-2xl border border-gray-200 bg-white shadow-sm p-6 md:p-8">
            <div className="prose prose-sm md:prose-base max-w-none text-gray-800">
              <p>
                D&N Charme olarak kişisel verilerinizin güvenliği ve gizliliğine önem veriyoruz. Bu Gizlilik Politikası,
                6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) ve ilgili mevzuat kapsamında kişisel verilerinizin
                hangi amaçlarla işlendiğini, hangi yöntemlerle toplandığını ve haklarınızı açıklar.
              </p>

              <h2 id="toplanan-kisisel-veriler">Toplanan Kişisel Veriler</h2>
              <p>
                Üyelik, sipariş, iletişim formları ve kampanya/abonelik süreçleri kapsamında ad-soyad, e-posta, telefon,
                adres, ödeme ve işlem bilgileri gibi kişisel verileriniz işlenebilir. Site kullanımınıza ilişkin çerez verileri
                de toplanabilir. Zorunlu olmayan verilerin paylaşımı tamamen isteğe bağlıdır.
              </p>

              <h2 id="isleme-amaclari">İşleme Amaçları</h2>
              <ul>
                <li>Sözleşmenin ifası: Siparişlerin alınması, ödemelerin gerçekleştirilmesi, teslimat ve iade süreçleri</li>
                <li>Müşteri ilişkileri: Destek talepleri, bildirimler, memnuniyet ölçümü</li>
                <li>Hukuki yükümlülüklerin yerine getirilmesi ve uyuşmazlıkların çözümü</li>
                <li>Güvenlik ve dolandırıcılık önleme</li>
                <li>İzinli pazarlama faaliyetleri ve kişiselleştirme (açık rıza mevcutsa)</li>
                <li>Site performansının analizi ve geliştirilmesi (çerez tercihlerinize bağlı olarak)</li>
              </ul>

              <h2 id="toplama-yontemi-ve-hukuki-sebep">Toplama Yöntemi ve Hukuki Sebep</h2>
              <p>
                Kişisel verileriniz, elektronik ortamda beyan formları, çerezler, üyelik ve sipariş işlemleri aracılığıyla
                toplanır. KVKK m.5 ve m.6’daki hukuki sebepler: sözleşmenin kurulması/ifası, hukuki yükümlülük, meşru menfaat,
                açık rıza (gerekli hallerde) ve hakların tesisi, kullanılması veya korunması.
              </p>

              <h2 id="veri-aktarimlari">Veri Aktarımları</h2>
              <p>
                Hizmet sağlayıcılarımıza (kargo, ödeme, barındırma/IT, müşteri destek), resmi kurum ve kuruluşlara (mevzuatın
                gerektirdiği hallerde) ve gerekmesi halinde hukuki danışman/iş ortaklarımıza aktarım yapılabilir. Yurt dışına
                aktarım söz konusu olduğunda KVKK’ya uygun koruma önlemleri sağlanır ve gerekli aydınlatmalar yapılır.
              </p>

              <h2 id="veri-saklama-sureleri">Veri Saklama Süreleri</h2>
              <p>
                Mevzuatta öngörülen süreler ve işleme amaçları doğrultusunda gerekli süre kadar saklanır, sürenin sonunda
                silinir, yok edilir veya anonim hale getirilir. Saklama politikalarımız düzenli aralıklarla gözden geçirilir.
              </p>

              <h2 id="ilgili-kisi-haklari">İlgili Kişi Hakları</h2>
              <p>
                KVKK m.11 kapsamında; kişisel verilerinize erişme, düzeltme, silme, işleme kısıtlama/itiraz etme, açık rızayı
                geri çekme ve tazminat talep etme haklarına sahipsiniz. Taleplerinizi <a href="/bize-ulasin">Bize Ulaşın</a>
                sayfamız üzerinden iletebilirsiniz.
              </p>

              <h2 id="cerezler-ve-tercihler">Çerezler ve Tercihler</h2>
              <p>
                Çerez kullanımı ve tercihlerinizi yönetmek için <a href="/cerez-politikasi">Çerez Politikası</a> sayfamızı
                inceleyebilirsiniz. Sitedeki çerez tercih yöneticisi üzerinden analitik ve pazarlama çerezlerini kontrol
                edebilirsiniz.
              </p>

              <h2 id="guvenlik">Güvenlik</h2>
              <p>
                Kişisel verilerinizin güvenliği için uygun teknik ve idari tedbirler alınmaktadır. Yetkisiz erişimi önlemek
                amacıyla erişim kontrolü, şifreleme, kayıt tutma ve düzenli denetimler uygulanır.
              </p>

              <h2 id="iletisim">İletişim</h2>
              <p>
                Bu politika hakkında sorularınız için <a href="/bize-ulasin">Bize Ulaşın</a> sayfamızdan bize ulaşabilirsiniz.
              </p>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
