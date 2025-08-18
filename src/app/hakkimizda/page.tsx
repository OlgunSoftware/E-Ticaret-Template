"use client";
import React from "react";

export default function AboutPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-gradient-to-b from-white via-gray-50 to-gray-100 py-20 px-6">
      <section className="relative max-w-4xl bg-white rounded-3xl shadow-xl p-8 sm:p-14 transform transition-all duration-700 ease-out animate-slide-fade overflow-hidden">
        {/* subtle sparkles */}
        <span className="sparkle" style={{ top: '8%', left: '12%', width: 8, height: 8 }} />
        <span className="sparkle" style={{ top: '22%', left: '85%', width: 6, height: 6 }} />
        <span className="sparkle" style={{ top: '60%', left: '92%', width: 7, height: 7 }} />
        <span className="sparkle" style={{ top: '78%', left: '18%', width: 6, height: 6 }} />

        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2 shimmer">D&N CHARME</h1>
        <h2 className="text-lg text-gray-500 mb-6">Ulaşılan Sade ve En Gösterişli Güzellik</h2>

        <div className="prose prose-lg text-gray-700">
          <p>
            D&N CHARME, güzelliği ulaşılmaz bir hayal olmaktan çıkarıyor. Bizim için gerçek zarafet; abartıdan uzak, sade ama çarpıcı bir ışıltıda gizli. Her parça, en yalın hâliyle bile dikkat çekmeyi başarır. Çünkü biz gösterişi parıltıda değil, detayda ararız.
          </p>

          <p>
            Minimal dokunuşlarla maksimum etki yaratan D&N CHARME koleksiyonları, şıklığın yeni tanımıdır. Herkesin kendini özel hissedebileceği, dokunduğu an fark yaratacağı tasarımlar sunuyoruz.
          </p>

          <p className="font-semibold">
            Güzelliğin en sade, en zarif ve en ulaşılabilir hâline hoş geldiniz.
          </p>

          <p className="mt-6 italic text-gray-600">
            D&N CHARME ile fark edilmek için çaba harcamazsınız — sadece kendiniz olmanız yeterlidir.
          </p>
        </div>

        {/* decorative bottom accent */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-6 w-40 h-1 rounded-full bg-gradient-to-r from-transparent via-yellow-300 to-transparent opacity-60 blur-sm" />

      <style jsx>{`
        .animate-slide-fade{ transform: translateY(10px); opacity: 0; animation: slideFadeIn 700ms ease-out forwards; }
        @keyframes slideFadeIn { to { transform: translateY(0); opacity: 1; } }

        /* heading shimmer */
        .shimmer{
          position: relative;
          background: linear-gradient(90deg, #000 0%, #b89b66 30%, #fff 50%, #b89b66 70%, #000 100%);
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          background-size: 200% 100%;
          animation: shimmer 3s linear infinite;
        }
        @keyframes shimmer{ 0% { background-position: -100% 0; } 100% { background-position: 100% 0; } }

        /* paragraph staggered fade-up */
        .prose p{ opacity: 0; transform: translateY(10px); animation: fadeUp 700ms ease-out forwards; }
        .prose p:nth-of-type(1){ animation-delay: 0.18s; }
        .prose p:nth-of-type(2){ animation-delay: 0.34s; }
        .prose p:nth-of-type(3){ animation-delay: 0.5s; }
        .prose p:nth-of-type(4){ animation-delay: 0.66s; }
        @keyframes fadeUp{ to { opacity: 1; transform: translateY(0); } }

        /* sparkles */
        .sparkle{
          position: absolute; display: block; border-radius: 9999px; background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.95), rgba(255,255,255,0.6) 30%, rgba(184,155,102,0.2) 60%, transparent 80%);
          opacity: 0; transform: scale(0.6);
          animation: sparkleFade 2.6s ease-in-out infinite;
          pointer-events: none;
        }
        .sparkle:nth-of-type(1){ animation-delay: 0.2s; }
        .sparkle:nth-of-type(2){ animation-delay: 0.9s; }
        .sparkle:nth-of-type(3){ animation-delay: 1.6s; }
        .sparkle:nth-of-type(4){ animation-delay: 2.2s; }
        @keyframes sparkleFade{ 0%{ opacity:0; transform: scale(0.6) translateY(-2px);} 40%{ opacity:0.9; transform: scale(1) translateY(0);} 100%{ opacity:0; transform: scale(0.8) translateY(-6px);} }
      `}</style>
      </section>
    </main>
  );
}
