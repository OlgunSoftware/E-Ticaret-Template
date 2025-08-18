"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { IconSearch } from "@/components/icons";
import { formatPrice } from "@/lib/format";

export default function SearchBar({ className = "", onAfterNavigate }: { className?: string; onAfterNavigate?: () => void }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<Array<{ id: number; title: string; slug: string; image: string; price: number; currency: string }>>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [dropdownRect, setDropdownRect] = useState<{ left: number; top: number; width: number } | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();

  // Click outside to close
  useEffect(() => {
    function onDocPointer(e: MouseEvent | TouchEvent) {
      const target = e.target as Node | null;
      const c = containerRef.current;
      const d = dropdownRef.current;
      if (!target) return;
      // If click/touch is inside input container or dropdown, do nothing
      if ((c && c.contains(target)) || (d && d.contains(target))) return;
      setOpen(false);
    }
    document.addEventListener('mousedown', onDocPointer);
    document.addEventListener('touchstart', onDocPointer, { passive: true });
    return () => {
      document.removeEventListener('mousedown', onDocPointer);
      document.removeEventListener('touchstart', onDocPointer);
    };
  }, []);

  // Debounced live search
  useEffect(() => {
    const term = q.trim();
    if (!term) { setResults([]); setOpen(false); return; }
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(term)}`);
        const data = await res.json();
        setResults(Array.isArray(data?.items) ? data.items : []);
        setOpen(true);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  // Position dropdown via portal to avoid clipping by header/container overflow
  useEffect(() => {
    if (!open) return;
    function updateRect() {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setDropdownRect({ left: rect.left, top: rect.bottom, width: rect.width });
    }
    updateRect();
    window.addEventListener("resize", updateRect);
    // capture scrolls on any ancestor
    window.addEventListener("scroll", updateRect, true);
    return () => {
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect, true);
    };
  }, [open]);

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        if (q.trim()) {
          router.push(`/products?search=${encodeURIComponent(q.trim())}`);
          onAfterNavigate?.();
          setOpen(false);
        }
      }}
      className={`w-full ${className}`}
    >
      <label htmlFor="search-input" className="sr-only">Ara</label>
      <div className="relative w-full" ref={containerRef}>
        <IconSearch className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
        <input
          id="search-input"
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Ürün, kategori veya koleksiyon ara"
          autoComplete="off"
          className="w-full h-11 md:h-12 rounded-full border border-gray-300/80 bg-white/95 pl-10 pr-4 text-sm placeholder-gray-500 shadow-sm outline-none transition focus:border-gray-400 focus:ring-2 focus:ring-gray-300"
        />
        {/* Submit button removed; users can press Enter to search */}

        {open && (results.length > 0 || loading) && dropdownRect && typeof document !== 'undefined' && createPortal(
          <div
            style={{ position: 'fixed', left: dropdownRect.left, top: dropdownRect.top + 8, width: dropdownRect.width }}
            className="z-[1000] rounded-xl border border-gray-200 bg-white shadow-xl"
            ref={dropdownRef}
          >
            {loading && (
              <div className="px-4 py-3 text-sm text-gray-500">Aranıyor…</div>
            )}
            {!loading && results.length === 0 && (
              <div className="px-4 py-3 text-sm text-gray-500">Sonuç bulunamadı</div>
            )}
            {!loading && results.length > 0 && (
              <ul className="max-h-72 overflow-auto divide-y divide-gray-100">
        {results.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
          onClick={() => { router.push(`/products/${r.slug}`); onAfterNavigate?.(); setOpen(false); }}
                      className="flex w-full items-center gap-3 px-3 py-2 hover:bg-gray-50 text-left"
                    >
                      <img src={r.image} alt={r.title} className="w-10 h-10 rounded-md object-cover bg-gray-100" />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm text-gray-800 line-clamp-1">{r.title}</div>
                        <div className="text-xs text-gray-600">{formatPrice({ value: r.price, currency: r.currency })}</div>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>,
          document.body
        )}
      </div>
    </form>
  );
}
