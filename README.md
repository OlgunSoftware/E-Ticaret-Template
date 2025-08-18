Bu repo, Next.js 15 App Router + Tailwind CSS ile kurulu, büyük ölçekli e‑ticaret altyapısı için başlangıç iskeletidir.

Özellikler
- Typescript, App Router (src/app)
- Tailwind CSS v4
- Basit sepet store'u (localStorage kalıcılığı)
- Ürün listeleme, ürün detay, sepet, ödeme sayfaları
- Mock veri ve örnek API route (`/api/products`)

Geliştirme

```pwsh
npm run dev
```

Üretim

```pwsh
npm run build
npm start
```

Yapı
- `src/types`: domain tipleri (Product, Cart, Price)
- `src/data`: mock veri
- `src/store`: sepet context'i
- `src/components`: ortak UI
- `src/app`: sayfalar, route'lar, API

## Prisma / PostgreSQL

1. Ortam değişkenleri `.env` dosyası oluştur:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DBNAME?schema=public"
SHADOW_DATABASE_URL="postgresql://USER:PASSWORD@HOST:PORT/DBNAME_shadow?schema=public"
```

2. Şema düzenlemek için `prisma/schema.prisma` dosyasını aç.

3. Client ve migrasyon üret:

```pwsh
npm install
npm run prisma:generate
npm run prisma:migrate -- --name init
```

4. Geliştirme sırasında tablo verisini incelemek için:

```pwsh
npm run prisma:studio
```

### Notlar
- Tetikleyici (trigger) fonksiyonları Prisma şemasında tutulmaz; bunları migration SQL dosyalarına manuel ekleyebilirsin.
- Ürün / variant ilişkileri ve indeksler büyük ölçüde şemaya yansıtıldı. Performans için gerekli ekstra composite index'leri migration içine ekleyebilirsin.
- `src/lib/prisma.ts` tekil PrismaClient instance'ı sağlar.

