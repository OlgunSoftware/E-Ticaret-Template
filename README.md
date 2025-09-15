# 🚀 E-Ticaret Template

Modern, ölçeklenebilir ve tam özellikli e-ticaret çözümü. Next.js 15, TypeScript, Prisma ve PostgreSQL ile geliştirilmiştir.

![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Prisma](https://img.shields.io/badge/Prisma-5.17-2D3748)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-336791)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-38B2AC)

## ✨ Özellikler

### 🛍️ E-Ticaret Özellikleri
- **Ürün Yönetimi**: Kapsamlı ürün kataloğu, kategoriler, stok takibi
- **Sepet Sistemi**: Gelişmiş sepet yönetimi (localStorage kalıcılığı)
- **Kullanıcı Hesapları**: Kayıt, giriş, profil yönetimi
- **Sipariş Yönetimi**: Sipariş oluşturma, takip, durum güncellemeleri
- **Adres Yönetimi**: Çoklu teslimat adresi desteği
- **Favori Ürünler**: Wishlist sistemi
- **Ödeme Sistemi**: Kart ve kapıda ödeme seçenekleri

### 🔧 Teknik Özellikler
- **Modern Stack**: Next.js 15 App Router, TypeScript, Tailwind CSS v4
- **Veritabanı**: PostgreSQL + Prisma ORM
- **Kimlik Doğrulama**: NextAuth.js ile güvenli oturum yönetimi
- **Admin Panel**: Ürün, sipariş ve kategori yönetimi
- **API**: RESTful API endpoints
- **Responsive**: Mobil-first tasarım yaklaşımı
- **SEO**: Server-side rendering, meta tag yönetimi

### 👥 Rol Tabanlı Erişim
- **Müşteri**: Alışveriş, hesap yönetimi
- **Personel**: Temel admin işlemleri
- **Admin**: Tam yönetim yetkisi

## 🚀 Kurulum

### Gereksinimler
- Node.js 18+ 
- PostgreSQL
- npm veya yarn

### 1. Projeyi Klonlayın
```bash
git clone https://github.com/OlgunSoftware/E-Ticaret-Template.git
cd E-Ticaret-Template
```

### 2. Bağımlılıkları Yükleyin
```bash
npm install
```

### 3. Ortam Değişkenlerini Ayarlayın
`.env` dosyası oluşturun:

```env
# Veritabanı
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DBNAME?schema=public"
SHADOW_DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DBNAME_shadow?schema=public"

# NextAuth
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"

# Site
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
```

### 4. Veritabanını Kurun
```bash
# Prisma client oluştur
npm run prisma:generate

# Veritabanı migration'larını çalıştır
npm run prisma:migrate

# (Opsiyonel) Prisma Studio ile veritabanını görüntüle
npm run prisma:studio
```

### 5. Geliştirme Sunucusunu Başlatın
```bash
npm run dev
```

Uygulama http://localhost:3000 adresinde çalışacaktır.

## 📁 Proje Yapısı

```
├── prisma/
│   ├── schema.prisma          # Veritabanı şeması
│   └── migrations/            # Veritabanı migration'ları
├── public/                    # Statik dosyalar
├── src/
│   ├── app/                   # Next.js App Router sayfaları
│   │   ├── admin/            # Admin panel
│   │   ├── api/              # API endpoints
│   │   ├── account/          # Kullanıcı hesap sayfaları
│   │   └── products/         # Ürün sayfaları
│   ├── components/           # React bileşenleri
│   │   ├── admin/           # Admin bileşenleri
│   │   ├── ui/              # UI bileşenleri
│   │   └── ...
│   ├── lib/                  # Utility fonksiyonları
│   ├── store/               # State management
│   └── types/               # TypeScript tipleri
```

## 🛠️ Geliştirme

### Scripts
```bash
npm run dev          # Geliştirme sunucusu
npm run build        # Production build
npm run start        # Production sunucusu
npm run lint         # ESLint kontrolü
npm run prisma:generate    # Prisma client oluştur
npm run prisma:migrate     # Veritabanı migration
npm run prisma:studio      # Prisma Studio aç
```

### Admin Paneli
- URL: `/admin`
- İlk admin kullanıcısını veritabanından manuel olarak oluşturun
- Role: `admin` veya `staff`

## 🌐 Deployment

### Vercel (Önerilen)
1. GitHub repository'yi Vercel'e bağlayın
2. Ortam değişkenlerini Vercel dashboard'da ayarlayın
3. PostgreSQL veritabanı sağlayıcısı seçin (Supabase, PlanetScale, vb.)
4. Deploy edin

### Diğer Platformlar
Bu proje Node.js destekleyen herhangi bir platforma deploy edilebilir:
- Railway
- Render
- Digital Ocean
- AWS
- Heroku

## 🔐 Güvenlik

- Parola hashleme (bcrypt)
- JWT tabanlı oturum yönetimi
- CSRF koruması
- SQL injection koruması (Prisma)
- XSS koruması
- Rol tabanlı erişim kontrolü

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'Add amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## 📄 Lisans

Bu proje MIT lisansı altında lisanslanmıştır. Detaylar için [LICENSE](LICENSE) dosyasına bakın.

## 💫 Teşekkürler

- [Next.js](https://nextjs.org/) - React framework
- [Prisma](https://prisma.io/) - Database ORM  
- [Tailwind CSS](https://tailwindcss.com/) - CSS framework
- [NextAuth.js](https://next-auth.js.org/) - Authentication

## 📞 İletişim

Sorularınız için:
- GitHub Issues
- Email: [email@example.com]
- LinkedIn: [LinkedIn Profile]

---

⭐ Bu projeyi beğendiyseniz yıldız vermeyi unutmayın!

