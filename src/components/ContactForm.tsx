"use client";
import { useMemo, useState } from "react";
import { IconCheckCircle, IconClose, IconUser, IconSearch as IconMail } from "./icons";

export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [values, setValues] = useState({ name: "", email: "", subject: "", message: "" });

  const emailValid = useMemo(() => /.+@.+\..+/.test(values.email), [values.email]);
  const canSubmit =
    values.name.trim().length >= 2 &&
    emailValid &&
    values.subject.trim().length >= 3 &&
    values.message.trim().length >= 10 &&
    status !== "loading";

  async function onSubmit(formData: FormData) {
    if (!canSubmit) return;
    setStatus("loading");
    setError(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: (formData.get("name") as string)?.trim() || "",
          email: (formData.get("email") as string)?.trim() || "",
          subject: (formData.get("subject") as string)?.trim() || "",
          message: (formData.get("message") as string)?.trim() || "",
        }),
      });
      if (!res.ok) throw new Error("Gönderilemedi");
      setStatus("success");
    } catch (e: any) {
      setError(e?.message || "Bir hata oluştu");
      setStatus("error");
    }
  }

  const baseInput =
    "w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-3 py-2.5 text-sm outline-none transition shadow-sm focus:bg-white focus:ring-2 focus:ring-black/10 focus:border-gray-300";

  return (
    <form action={onSubmit} className="p-5 md:p-6 space-y-5">
      {status === "success" ? (
        <div className="rounded-xl bg-green-50 border border-green-200 text-green-800 p-4 text-sm flex items-center gap-2">
          <IconCheckCircle className="h-5 w-5" />
          Mesajınız alındı. En kısa sürede dönüş yapacağız.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <label className="block text-xs font-medium text-gray-600 mb-1">Ad Soyad</label>
              <div className="relative">
                <IconUser className="h-4 w-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  name="name"
                  value={values.name}
                  onChange={(e) => setValues((v) => ({ ...v, name: e.target.value }))}
                  placeholder="Adınız ve soyadınız"
                  minLength={2}
                  required
                  className={baseInput}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">E-posta</label>
              <div className="relative">
                {/* Reusing search icon as mail glyph for simplicity */}
                <IconMail className="h-4 w-4 text-gray-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={(e) => setValues((v) => ({ ...v, email: e.target.value }))}
                  placeholder="ornek@eposta.com"
                  required
                  className={baseInput}
                  aria-invalid={!emailValid}
                />
              </div>
              {!emailValid && values.email.length > 0 && (
                <p className="mt-1 text-xs text-red-600">Geçerli bir e-posta girin</p>
              )}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Konu</label>
            <div className="relative">
              <span className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">#</span>
              <input
                name="subject"
                value={values.subject}
                onChange={(e) => setValues((v) => ({ ...v, subject: e.target.value }))}
                placeholder="Konu başlığı"
                minLength={3}
                required
                className={baseInput}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Mesaj</label>
            <div className="relative">
              <textarea
                name="message"
                rows={6}
                value={values.message}
                onChange={(e) => setValues((v) => ({ ...v, message: e.target.value }))}
                placeholder="Bize iletmek istediğiniz mesajınızı yazın"
                minLength={10}
                required
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm outline-none transition shadow-sm focus:bg-white focus:ring-2 focus:ring-black/10 focus:border-gray-300"
              />
              <div className="mt-1 text-[11px] text-gray-500">En az 10 karakter</div>
            </div>
          </div>
          {status === "error" && (
            <div className="rounded-lg bg-red-50 border border-red-200 text-red-700 p-3 text-sm flex items-center gap-2">
              <IconClose className="h-4 w-4" /> {error}
            </div>
          )}
          <div className="flex items-center justify-between pt-2">
            <p className="text-[11px] text-gray-500">Bu formu göndererek Gizlilik Politikamızı kabul edersiniz.</p>
            <button
              disabled={!canSubmit}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-black text-white text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-md transition"
            >
              {status === "loading" ? (
                <span className="inline-flex items-center gap-2">
                  <span className="h-4 w-4 rounded-full border-2 border-white/60 border-t-transparent animate-spin" />
                  Gönderiliyor…
                </span>
              ) : (
                <span>Gönder</span>
              )}
            </button>
          </div>
        </>
      )}
    </form>
  );
}
