"use client";
import { useEffect, useMemo, useState } from "react";

// Simple cookie preference manager stored in localStorage
// keys: dn_cookie_consent: { necessary: true, analytics: boolean, marketing: boolean, timestamp }

type Prefs = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  timestamp: number;
};

const STORAGE_KEY = "dn_cookie_consent";

function loadPrefs(): Prefs | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Prefs) : null;
  } catch {
    return null;
  }
}

function savePrefs(p: Prefs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {}
}

export default function CookieConsent() {
  const [shown, setShown] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    const existing = loadPrefs();
    if (!existing) {
      setShown(true);
    } else {
      // could initialize trackers based on prefs here
    }
  }, []);

  const prefs = useMemo<Prefs>(() => ({ necessary: true, analytics, marketing, timestamp: Date.now() }), [analytics, marketing]);

  function acceptAll() {
    setAnalytics(true);
    setMarketing(true);
    const p = { necessary: true, analytics: true, marketing: true, timestamp: Date.now() } as Prefs;
    savePrefs(p);
    setShown(false);
  }

  function saveSelection() {
    savePrefs(prefs);
    setShown(false);
    setOpenModal(false);
  }

  function openPreferences() {
    setOpenModal(true);
  }

  return (
    <>
      {/* Banner */}
      {shown && !openModal && (
        <div className="fixed inset-x-0 bottom-0 z-[1000] px-4 pb-4">
          <div className="mx-auto max-w-4xl rounded-2xl border border-gray-200 bg-white shadow-xl p-4 md:p-5">
            <div className="md:flex md:items-center md:justify-between md:gap-6">
              <div className="text-sm text-gray-700">
                Web sitemizde deneyiminizi geliştirmek için çerezler kullanıyoruz. Bazıları Site'nin
                çalışması için gereklidir; diğerleri analitik ve pazarlama amaçlıdır. Detaylar için
                <a className="underline ml-1" href="/cerez-politikasi">Çerez Politikası</a>.
              </div>
              <div className="flex items-center gap-2 mt-3 md:mt-0">
                <button onClick={openPreferences} className="px-3 py-2 text-sm rounded-xl border border-gray-300 hover:bg-gray-50">Tercihler</button>
                <button onClick={acceptAll} className="px-3 py-2 text-sm rounded-xl bg-black text-white hover:shadow-md">Tümünü Kabul Et</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal */}
      {openModal && (
        <div className="fixed inset-0 z-[1100]">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpenModal(false)} />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[92vw] max-w-lg rounded-2xl bg-white shadow-2xl border border-gray-200">
            <div className="p-5 border-b">
              <h2 className="text-lg font-semibold text-gray-900">Çerez Tercihleri</h2>
              <p className="text-sm text-gray-600 mt-1">Hangi çerezleri etkinleştirmek istediğinizi seçin.</p>
            </div>
            <div className="p-5 space-y-4">
              <div className="rounded-xl border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900">Zorunlu Çerezler</div>
                    <div className="text-sm text-gray-600">Site'nin temel işlevleri için gereklidir ve kapatılamaz.</div>
                  </div>
                  <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700">Açık</span>
                </div>
              </div>
              <div className="rounded-xl border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900">Analitik Çerezler</div>
                    <div className="text-sm text-gray-600">Site performansını ve kullanımını analiz eder.</div>
                  </div>
                  <label className="inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} />
                    <span className={`w-11 h-6 rounded-full transition ${analytics ? "bg-black" : "bg-gray-300"} relative`}>
                      <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition ${analytics ? "translate-x-5" : ""}`} />
                    </span>
                  </label>
                </div>
              </div>
              <div className="rounded-xl border border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium text-gray-900">Pazarlama Çerezleri</div>
                    <div className="text-sm text-gray-600">Kişiselleştirilmiş reklam ve kampanyalar.</div>
                  </div>
                  <label className="inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only" checked={marketing} onChange={(e) => setMarketing(e.target.checked)} />
                    <span className={`w-11 h-6 rounded-full transition ${marketing ? "bg-black" : "bg-gray-300"} relative`}>
                      <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-white shadow transition ${marketing ? "translate-x-5" : ""}`} />
                    </span>
                  </label>
                </div>
              </div>
            </div>
            <div className="p-5 border-t flex items-center justify-end gap-2">
              <button onClick={() => setOpenModal(false)} className="px-3 py-2 text-sm rounded-xl border border-gray-300 hover:bg-gray-50">İptal</button>
              <button onClick={saveSelection} className="px-3 py-2 text-sm rounded-xl bg-black text-white hover:shadow-md">Kaydet</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
