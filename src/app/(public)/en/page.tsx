import type { Metadata } from "next";
import Link from "next/link";
import { getPlanPrice } from "@/lib/billing/price";
import { TRIAL_DAYS } from "@/lib/billing/trial";
import { BRAND } from "@/lib/brand";
import { appUrl, signupsOpen } from "@/lib/env";
import { JsonLd } from "@/components/free-tools/json-ld";

const TITLE = "Masquedf: the all-in-one toolkit for freelancers in Spain";
const DESCRIPTION =
  "Invoices with your logo, expenses, Spanish VAT and income tax calculators, an AI assistant and 20+ tools for self-employed people (autónomos) in Spain. 3-day free trial.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/en", languages: { es: "/", en: "/en", "x-default": "/" } },
  openGraph: { title: TITLE, description: DESCRIPTION, url: "/en", type: "website", locale: "en_GB" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const FEATURES = [
  { emoji: "🤖", title: "AI assistant", text: "Ask it anything by typing or by voice: client emails, payment reminders, replies to reviews, translations, summaries and step-by-step plans. Turn answers into tasks or notes. Up to 30 messages a day, included." },
  { emoji: "🧾", title: "Invoices and quotes", text: "Professional invoices with your logo and colours in three designs. Spanish VAT (IVA) and withholding tax (IRPF) calculated to the cent, automatic numbering and a ready-to-send PDF." },
  { emoji: "📊", title: "Finances", text: "Record income and expenses by category, see your monthly balance with charts and track your investments." },
  { emoji: "✅", title: "Tasks and habits", text: "To-do lists with priorities, deadlines and reminders, plus habit tracking with streaks." },
  { emoji: "📝", title: "Notes and appointments", text: "Notes with tags and search, appointments with reminders, export to your calendar." },
  { emoji: "🔄", title: "File converter", text: "26 formats: PDF to Word, Excel to CSV, iPhone photos to JPG… Your files never leave your device." },
  { emoji: "🎙️", title: "Voice to text", text: "Dictate instead of typing and save it to your notes. It can also read any text aloud." },
  { emoji: "🧮", title: "Spanish tax calculators", text: "VAT, invoices with withholding, your hourly rate, profit margin, self-employed social security fee and the quarterly Modelo 303 and Modelo 130." },
  { emoji: "🛠️", title: "Everyday utilities", text: "QR codes for your Wi-Fi or website, image compression, video to MP3, secure passwords and splitting shared expenses." },
  { emoji: "🧹", title: "Data cleaner", text: "Upload a CSV or PDF of contacts and remove duplicates, tidy up emails and phone numbers." },
];

const FAQ = [
  { q: "Is the app in English?", a: "Not yet: the app itself is in Spanish. It is very visual and easy to use, and the AI assistant understands and answers in English." },
  { q: "Is it for me if I'm a foreigner working in Spain?", a: "Yes. If you are registered as self-employed (autónomo) in Spain, the invoices and tax calculators follow Spanish rules: VAT, IRPF withholding and the quarterly tax returns." },
  { q: "How does the free trial work?", a: `You get ${TRIAL_DAYS} days with full access. You add your card through Stripe's secure checkout, but nothing is charged until the trial ends. Cancel before then and you pay nothing.` },
  { q: "Can I cancel at any time?", a: "Yes, in one click from “Mi cuenta” (My account). No commitment and no cancellation fees." },
  { q: "What about my data?", a: "It is private: only you can see it. You can download a full copy at any time or delete your account and all your data." },
];

export default async function EnglishPage() {
  const price = await getPlanPrice();
  const amount = price ? `€${(price.amount / 100).toFixed(2)}` : "€4.99";
  const open = signupsOpen();
  const cta = open ? "/registro" : "/contacto";

  return (
    <div lang="en" className="mx-auto max-w-6xl px-4 pb-24 pt-12">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "SoftwareApplication",
              name: BRAND.name,
              url: `${appUrl()}/en`,
              applicationCategory: "BusinessApplication",
              operatingSystem: "Web, Android, iOS",
              inLanguage: "es-ES",
              description: DESCRIPTION,
              offers: { "@type": "Offer", price: price ? (price.amount / 100).toFixed(2) : "4.99", priceCurrency: "EUR" },
            },
            { "@type": "FAQPage", inLanguage: "en", mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
          ],
        }}
      />

      <section className="text-center">
        <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-sm font-bold text-amber-800 ring-1 ring-amber-200">
          🎁 {TRIAL_DAYS}-day free trial · then {amount}/month
        </p>
        <h1 className="mx-auto mt-5 max-w-3xl font-display text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl">
          Your freelance office in Spain,{" "}
          <span className="bg-gradient-to-r from-brand-600 to-fuchsia-600 bg-clip-text text-transparent">all in one place</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
          Invoices, expenses, Spanish taxes, tasks and an AI assistant for self-employed people (autónomos) in Spain. Stop juggling ten apps: get 20+ tools in your browser, on your phone or computer.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href={cta} data-track="EN → registro" className="rounded-xl bg-brand-600 px-6 py-3.5 font-semibold text-white shadow-lg shadow-brand-600/25 transition hover:bg-brand-700">
            {open ? "Start your free trial" : "Contact us"}
          </Link>
          <Link href="/herramientas-gratis" className="rounded-xl bg-white px-6 py-3.5 font-semibold text-slate-800 ring-1 ring-slate-200 transition hover:bg-slate-50">
            Try the free tools
          </Link>
        </div>
        <p className="mt-4 text-sm text-slate-500">No commitment · cancel in one click · the app interface is in Spanish</p>
      </section>

      <section aria-labelledby="features" className="mt-24">
        <h2 id="features" className="text-center font-display text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Everything you can do</h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <li key={f.title} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <span aria-hidden="true" className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-brand-50 to-fuchsia-50 text-2xl ring-1 ring-brand-100">{f.emoji}</span>
              <h3 className="mt-3 font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">{f.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-20 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl bg-brand-950 p-7 text-white">
          <h2 className="font-display text-2xl font-bold">Simple pricing</h2>
          <p className="mt-3 font-display text-5xl font-bold">{amount}<span className="text-lg font-medium text-brand-200">/month</span></p>
          <ul className="mt-5 space-y-2 text-brand-100">
            <li>✓ {TRIAL_DAYS}-day free trial, nothing charged today</li>
            <li>✓ All tools included, VAT included</li>
            <li>✓ Secure payments with Stripe</li>
            <li>✓ Cancel any time, no commitment</li>
            <li>✓ Your data is private and exportable</li>
          </ul>
          <Link href={cta} className="mt-6 inline-block rounded-xl bg-white px-5 py-3 font-semibold text-brand-900 hover:bg-brand-50">
            {open ? "Start free trial →" : "Contact us →"}
          </Link>
        </div>
        <div className="rounded-3xl border border-violet-200 bg-gradient-to-br from-violet-50 via-white to-amber-50 p-7">
          <h2 className="font-display text-2xl font-bold text-slate-900">🎁 Invite 3 friends, get 50% off</h2>
          <p className="mt-3 text-slate-600">
            Share your personal link from “Mi cuenta”. When 3 friends sign up and confirm their email, you get 50% off your subscription for as long as it stays active.
          </p>
          <h2 className="mt-8 font-display text-2xl font-bold text-slate-900">🆓 Free tools, no sign-up</h2>
          <p className="mt-3 text-slate-600">
            Free invoice generator, VAT and quarterly tax calculators, self-employed fee calculator, QR codes, image compression and more.
          </p>
          <Link href="/herramientas-gratis" className="mt-4 inline-block font-semibold text-brand-700 underline">See the free tools →</Link>
        </div>
      </section>

      <section aria-labelledby="faq-en" className="mx-auto mt-20 max-w-3xl">
        <h2 id="faq-en" className="text-center font-display text-3xl font-bold tracking-tight text-slate-900">Questions</h2>
        <div className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
          {FAQ.map((f) => (
            <details key={f.q} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-slate-900">
                <h3>{f.q}</h3>
                <span aria-hidden="true" className="text-xl text-slate-400 transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <p className="mt-12 text-center text-sm text-slate-500">
        <Link href="/" hrefLang="es" className="underline">Ver en español</Link>
      </p>
    </div>
  );
}
