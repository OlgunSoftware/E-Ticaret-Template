import ContactForm from "../../components/ContactForm";

export const metadata = {
  title: "Bize Ulaşın | D&N Charme",
  description: "Sorularınız ve geri bildirimleriniz için bize ulaşın.",
};

export default function ContactPage() {
  return (
    <main className="min-h-[60vh] bg-white">
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-2xl md:text-3xl font-semibold text-gray-900 mb-2">Bize Ulaşın</h1>
        <p className="text-gray-600 mb-6">Sorularınız, önerileriniz veya destek talepleriniz için formu doldurabilirsiniz.</p>
        <div className="rounded-xl shadow-md border border-gray-100 bg-white">
          <ContactForm />
        </div>
      </section>
    </main>
  );
}
