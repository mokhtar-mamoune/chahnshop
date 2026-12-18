import Link from "next/link";
import { prisma } from "@/lib/db";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/lang";
import { getRates, formatMru } from "@/lib/money";
import { ProductCard } from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export default async function Home() {
  const lang = await getLang();
  const t = dict[lang];
  const rates = await getRates();

  const [featured, categories, count] = await Promise.all([
    prisma.product.findMany({
      where: { status: "ACTIVE", featured: true },
      include: { tiers: true, category: true },
      take: 8,
      orderBy: { createdAt: "desc" },
    }),
    prisma.category.findMany({ include: { _count: { select: { products: true } } } }),
    prisma.product.count({ where: { status: "ACTIVE" } }),
  ]);

  const products =
    featured.length > 0
      ? featured
      : await prisma.product.findMany({
          where: { status: "ACTIVE" },
          include: { tiers: true, category: true },
          take: 8,
          orderBy: { createdAt: "desc" },
        });

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-cyan-500 text-white">
        {/* décor */}
        <div className="pointer-events-none absolute -top-24 -end-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 start-1/4 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl" />
        <div className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "28px 28px" }} />
        <div className="relative mx-auto max-w-6xl px-4 py-16 sm:py-24 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold tracking-wide backdrop-blur">
            🚢 {t.tagline}
          </span>
          <h1 className="mt-5 text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-tight drop-shadow-sm">
            {lang === "ar" ? "استورد منتجاتك المفضلة من الصين" : "Importez vos produits préférés de Chine"}
          </h1>
          <p className="mt-5 text-brand-50/90 max-w-xl mx-auto text-base sm:text-lg">
            {lang === "ar"
              ? "سوق إلكتروني متخصص في الاستيراد من الصين إلى موريتانيا. أسعار بالجملة، دفع محلي، وتوصيل حتى بابك."
              : "Marketplace spécialisé dans l'import Chine → Mauritanie. Prix de gros, paiement local et livraison jusqu'à votre porte."}
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              href="/catalogue"
              className="rounded-2xl bg-white px-8 py-4 font-extrabold text-brand-700 shadow-xl shadow-brand-900/20 hover:scale-105 hover:bg-brand-50 transition-transform"
            >
              {t.catalog} ({count})
            </Link>
            <Link
              href="/sourcing"
              className="rounded-2xl border-2 border-white/50 px-8 py-4 font-bold text-white backdrop-blur hover:bg-white/15 hover:scale-105 transition-transform"
            >
              {t.sourcing}
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-brand-50/80 font-medium">
            <span>✓ {lang === "ar" ? "دفع Bankily / Masrvi / Sedad" : "Paiement Bankily / Masrvi / Sedad"}</span>
            <span>✓ {lang === "ar" ? "توصيل لكل ولايات موريتانيا" : "Livraison dans toutes les wilayas"}</span>
            <span>✓ {lang === "ar" ? "أسعار الجملة مباشرة" : "Prix de gros directs"}</span>
          </div>
          <p className="mt-6 text-xs text-brand-100/80">
            {t.currencyNote} — 1 CNY ≈ {rates.CNY} MRU · 1 USD ≈ {rates.USD} MRU
          </p>
        </div>
      </section>

      {/* Avantages */}
      <section className="mx-auto max-w-6xl px-4 -mt-10 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { icon: "💳", title: lang === "ar" ? "دفع محلي" : "Paiement local", desc: lang === "ar" ? "Bankily, Masrvi, Sedad et virement" : "Bankily, Masrvi, Sedad et virement" },
            { icon: "🚚", title: lang === "ar" ? "توصيل وطني" : "Livraison nationale", desc: lang === "ar" ? "Toutes les wilayas de Mauritanie" : "Partout en Mauritanie" },
            { icon: "🔍", title: lang === "ar" ? "توريد حسب الطلب" : "Sourcing sur mesure", desc: lang === "ar" ? "Nous trouvons tout produit en Chine" : "On trouve n'importe quel produit en Chine" },
          ].map((f) => (
            <div key={f.title} className="product-card flex items-center gap-4 p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-2xl">{f.icon}</span>
              <div>
                <p className="font-bold text-sm">{f.title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Catégories */}
      {categories.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-10">
          <h2 className="text-xl font-bold mb-4">{t.allCategories}</h2>
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
            {categories.map((c) => (
              <Link
                key={c.id}
                href={`/catalogue?categorie=${c.slug}`}
                className="shrink-0 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium hover:border-brand-500 hover:text-brand-700 transition"
              >
                {lang === "ar" ? c.nameAr : c.nameFr}
                <span className="ms-1 text-slate-400">({c._count.products})</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Produits */}
      <section className="mx-auto max-w-6xl px-4 pb-6">
        <div className="flex items-end justify-between mb-5">
          <h2 className="text-2xl font-extrabold">{t.featured}</h2>
          <Link href="/catalogue" className="text-sm font-bold text-brand-600 hover:text-brand-700">
            {lang === "ar" ? "عرض الكل ←" : "Tout voir →"}
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} lang={lang} cnyRate={rates.CNY} />
          ))}
        </div>
      </section>

      {/* CTA sourcing */}
      <section className="mx-auto max-w-6xl px-4 py-10">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-brand-900 text-white p-8 sm:p-12">
          <div className="pointer-events-none absolute -end-16 -top-16 h-48 w-48 rounded-full bg-brand-500/20 blur-2xl" />
          <div className="relative flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-bold">{t.sourcing}</h3>
            <p className="text-slate-300 mt-1 max-w-md">{t.sourcingDesc}</p>
          </div>
          <Link
            href="/sourcing"
            className="shrink-0 rounded-xl bg-brand-500 px-6 py-3 font-bold hover:bg-brand-400 transition"
          >
            {t.sourcingForm} →
          </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
