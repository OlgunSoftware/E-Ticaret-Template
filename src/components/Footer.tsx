"use client";
import Link from "next/link";
import { useState } from "react";
import Image from "next/image";

// Sosyal medya ikonları (inline SVG)
const SocialIcons = {
  Instagram: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2.2c3.2 0 3.6.01 4.9.07 3.2.15 4.8 1.7 4.9 4.9.06 1.3.07 1.7.07 4.9s-.01 3.6-.07 4.9c-.15 3.2-1.7 4.8-4.9 4.9-1.3.06-1.7.07-4.9.07s-3.6-.01-4.9-.07c-3.2-.15-4.8-1.7-4.9-4.9C2.21 15.6 2.2 15.2 2.2 12s.01-3.6.07-4.9c.15-3.2 1.7-4.8 4.9-4.9C8.4 2.21 8.8 2.2 12 2.2Zm0 2c-3.16 0-3.53.01-4.77.07-2.2.1-3.22 1.15-3.32 3.32-.06 1.24-.07 1.6-.07 4.77s.01 3.53.07 4.77c.1 2.17 1.12 3.22 3.32 3.32 1.24.06 1.61.07 4.77.07s3.53-.01 4.77-.07c2.17-.1 3.22-1.15 3.32-3.32.06-1.24.07-1.61.07-4.77s-.01-3.53-.07-4.77c-.1-2.17-1.15-3.22-3.32-3.32-1.24-.06-1.61-.07-4.77-.07Zm0 3.7a5.1 5.1 0 1 1 0 10.2 5.1 5.1 0 0 1 0-10.2Zm0 2a3.1 3.1 0 1 0 0 6.2 3.1 3.1 0 0 0 0-6.2Zm5.65-2.98a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" />
    </svg>
  ),
  Facebook: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.14 8.44 9.94v-7.03H8.08v-2.9h2.36v-2.2c0-2.33 1.38-3.62 3.5-3.62.7 0 1.43.12 2.13.21v2.34h-1.2c-1.18 0-1.55.73-1.55 1.48v1.79h2.64l-.42 2.9h-2.22V22c4.78-.8 8.44-4.94 8.44-9.94Z" />
    </svg>
  ),
  Twitter: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22.46 6c-.77.35-1.6.58-2.46.69a4.28 4.28 0 0 0 1.88-2.37 8.6 8.6 0 0 1-2.72 1.04 4.28 4.28 0 0 0-7.4 2.92c0 .33.04.66.1.97A12.15 12.15 0 0 1 3.16 5.1a4.28 4.28 0 0 0 1.32 5.71 4.24 4.24 0 0 1-1.94-.54v.06a4.28 4.28 0 0 0 3.43 4.19c-.47.13-.96.2-1.47.2-.35 0-.71-.03-1.04-.1a4.29 4.29 0 0 0 4 2.97A8.6 8.6 0 0 1 2 19.54a12.15 12.15 0 0 0 6.58 1.93c7.89 0 12.21-6.53 12.21-12.2 0-.19 0-.39-.01-.58A8.58 8.58 0 0 0 22.46 6Z" />
    </svg>
  ),
  Pinterest: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2a10 10 0 0 0-3.55 19.39c-.05-.82-.1-2.08.02-2.98.11-.77.73-4.9.73-4.9s-.19-.39-.19-.97c0-.91.53-1.6 1.18-1.6.56 0 .83.42.83.92 0 .56-.36 1.39-.55 2.16-.16.64.32 1.16.94 1.16 1.12 0 1.99-1.19 1.99-2.91 0-1.52-1.09-2.59-2.65-2.59-1.81 0-2.88 1.36-2.88 2.76 0 .55.21 1.14.47 1.46.05.06.06.12.05.19-.05.21-.16.64-.18.73-.03.12-.09.15-.22.09-.8-.37-1.3-1.53-1.3-2.47 0-2.01 1.46-3.86 4.21-3.86 2.21 0 3.91 1.58 3.91 3.69 0 2.2-1.39 3.98-3.32 3.98-.65 0-1.26-.34-1.46-.73 0 0-.32 1.2-.39 1.48-.15.57-.56 1.28-.81 1.71.61.19 1.25.29 1.92.29a10 10 0 0 0 0-20Z" />
    </svg>
  ),
  Youtube: () => (
    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.5 6.2a3 3 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3 3 0 0 0 .5 6.2C0 8.07 0 12 0 12s0 3.93.5 5.81a3 3 0 0 0 2.12 2.14C4.5 20.45 12 20.45 12 20.45s7.5 0 9.38-.51A3 3 0 0 0 24 17.81C24 15.93 24 12 24 12s0-3.93-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z" />
    </svg>
  ),
};

const desktopSections = [
      {
    title: "Keşfetmek",
    links: [
      { label: "Charm'lar", href: "/products?category=Charm" },
      { label: "Bileklikler", href: "/products?category=Bileklik" },
      
  { label: "Küpeler", href: "/products?category=Küpeler" },
      
      { label: "Pandora", href: "/products?category=Pandora" },

      { label: "Çelik Kolyeler", href: "/products?category=Çelik Kolyeler" },

    ],
  },
  {
    title: "Yardım",
    links: [
      { label: "Bize Ulaşın", href: "/bize-ulasin" },
      { label: "İade ve Değişim", href: "/iade-ve-degisim" },
      
      
    ],
  },
  {
    title: "Hakkımızda",
    links: [
      { label: "D&N Charme", href: "/hakkimizda" },
      
    ],
  },
 
  {
    title: "Yasal",
    links: [
      { label: "Gizlilik Politikası", href: "/gizlilik-politikasi" },
      { label: "Çerez Politikası", href: "/cerez-politikasi" },
      
      
    ],
  },
];

const Footer = () => {
  const [openSections, setOpenSections] = useState<{ [key: string]: boolean }>({});
  const [email, setEmail] = useState("");

  const toggleSection = (title: string) => {
    setOpenSections((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Newsletter subscription:", email);
    setEmail("");
  };

  return (
    <footer className="bg-white text-gray-700 rounded-t-2xl shadow-lg border-t border-gray-200">
      {/* Üst bölüm: Bülten aboneliği */}

      {/* Desktop kartlar */}
      <div className="hidden lg:block">
        <div className="max-w-7xl mx-auto px-6 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 justify-items-center">
            {desktopSections.map((section) => (
              <div
                key={section.title}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow w-full max-w-[300px]"
              >
                <h3 className="font-gotham text-sm uppercase tracking-wider mb-5 text-black font-semibold">
                  {section.title}
                </h3>
                <ul className="space-y-3 text-sm">
                  {section.links.map((item) => (
                    <li key={item.label}>
                      <Link
                        href={item.href}
                        className="hover:text-black transition-transform duration-150 inline-flex items-center gap-2 group"
                      >
                        <span className="translate-x-0 group-hover:translate-x-0.5 transition">{item.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile accordion (kart) */}
      <div className="lg:hidden py-4">
        {desktopSections.map((section) => (
          <div
            key={section.title}
            className="mx-4 my-3 bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
          >
            <button
              className="flex justify-between items-center w-full py-5 px-6 text-left font-gotham font-semibold text-black hover:bg-gray-50 transition-colors"
              onClick={() => toggleSection(section.title)}
            >
              <span className="uppercase tracking-wide text-sm">{section.title}</span>
              <span
                className={`text-lg transition-transform duration-200 ${openSections[section.title] ? "rotate-45" : ""}`}
                aria-hidden="true"
              >
                +
              </span>
            </button>
            {openSections[section.title] && (
              <div className="px-6 pb-5 bg-white">
                <ul className="space-y-3 text-sm">
                  {section.links.map((item) => (
                    <li key={item.label}>
                      <Link href={item.href} className="block py-1 hover:text-black transition-colors">
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Bottom bar (kart) */}
      <div>
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="px-6 py-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <Link href="/" aria-label="Anasayfa" className="inline-flex items-center hover:opacity-90 transition-opacity">
                <Image
                  src="/logo.png"
                  alt="DNCharme Logo"
                  width={200}
                  height={100}
                  priority
                  className="h-30 w-30"
                />
              </Link>

              <div className="flex items-center gap-3">
                {[
                  { name: "Instagram", Icon: SocialIcons.Instagram, href: "https://www.instagram.com/dncharme04/" },
                  { name: "Facebook", Icon: SocialIcons.Facebook, href: "https://facebook.com/dncharme" },
                  { name: "Twitter", Icon: SocialIcons.Twitter, href: "https://twitter.com/dncharme" },
                  { name: "Pinterest", Icon: SocialIcons.Pinterest, href: "https://pinterest.com/dncharme" },
                  { name: "Youtube", Icon: SocialIcons.Youtube, href: "https://youtube.com/dncharme" },
                ].map(({ name, Icon, href }) => (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`DNCharme ${name}`}
                    className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:text-black transition-all duration-200 hover:scale-110 hover:shadow"
                  >
                    <Icon />
                  </a>
                ))}
              </div>

              <div className="text-sm text-gray-500 text-center md:text-right">
                © {new Date().getFullYear()} D&N Charme. Tüm hakları saklıdır.
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;