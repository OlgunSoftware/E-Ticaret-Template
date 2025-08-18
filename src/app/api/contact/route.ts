import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null) as { name?: string; email?: string; subject?: string; message?: string } | null;
    if (!body) return NextResponse.json({ error: "Geçersiz istek" }, { status: 400 });
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim();
    const subject = String(body.subject || '').trim();
    const message = String(body.message || '').trim();

    if (!name || !email || !subject || !message) {
      return NextResponse.json({ error: "Tüm alanlar zorunludur" }, { status: 400 });
    }

    // Burada e-posta gönderme ya da destek kaydı oluşturma entegrasyonu eklenebilir.
    // Şimdilik sadece loglayalım.
    console.log("CONTACT_FORM", { name, email, subject, message });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Contact form error", err);
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}
