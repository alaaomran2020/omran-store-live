import { BadgeCheck, Gift, MessageCircle, Sparkles } from "lucide-react";
import { Link } from "wouter";
import AnnouncementBar from "@/components/AnnouncementBar";
import BrandHeader from "@/components/BrandHeader";
import { SeoMetadata } from "@/components/SeoMetadata";
import SiteFooter from "@/components/SiteFooter";
import { MAIN_CONTENT_ID } from "@/lib/a11y";
import { whatsappNumber } from "@/lib/productFormat";

/** النص التعريفي مطابق للـHTML الأولي في scripts/static-seo-shell.mjs. */
const REWARDS_INTRO = "تابع الصفحة عشان تعرف أحدث المزايا والعروض الخاصة المتاحة لعملائنا.";

/* كل بند هنا مبني على حاجة موجودة فعلًا في المتجر: برنامج Omran VIP وصفحاته،
   بيع الجملة والقطاعي، والتسجيل في الفوتر. مفيش عروض أو نسب مخترعة. */
const BENEFITS = [
  {
    title: "كروت Omran VIP",
    body: "برنامج بطاقات بخصومات على عروض عمران تويز وعروض الأماكن المشاركة، وكل عرض بشروطه وحد أقصى واضح.",
    href: "/vip",
    cta: "تفاصيل البرنامج والشروط",
  },
  {
    title: "أسعار الجملة والقطاعي",
    body: "إحنا بنبيع جملة وقطاعي. لو بتشتري بكميات لمحل أو مدرسة أو مناسبة، اسأل عن سعر الجملة والتوفر على واتساب.",
    href: "/products",
    cta: "تصفح الكتالوج",
  },
  {
    title: "جديد المنتجات والعروض",
    body: "سجّل رقم موبايلك مرة واحدة من الفوتر عشان يوصلك جديد المنتجات والعروض، من غير كلمة مرور ولا بيانات دفع.",
    href: "/contact",
    cta: "تواصل معنا",
  },
] as const;

const STEPS = [
  "اختار المنتج من الكتالوج وشوف الصور والتفاصيل.",
  "اضغط زر الاستفسار على واتساب، وابعت كود المنتج اللي ظاهر في الصفحة.",
  "هنرد عليك بالسعر والتوفر، واسأل عن الاستلام من الفرع أو التوصيل.",
] as const;

export default function Rewards() {
  const support = whatsappNumber();
  const whatsappHref = support
    ? `https://wa.me/${support}?text=${encodeURIComponent("مرحبًا، عايز أعرف العروض والمزايا المتاحة لعملاء عمران تويز.")}`
    : undefined;

  return (
    <div dir="rtl" className="min-h-screen bg-brand-cream text-brand-ink">
      <SeoMetadata path="/rewards" title="مزايا وعروض العملاء | شركة عمران التجارية" description="تابع صفحة مزايا وعروض العملاء في عمران تويز من شركة عمران التجارية، واطلع على المعلومات المنشورة عن المزايا والعروض عند تحديث الصفحة." />
      <AnnouncementBar />
      <BrandHeader />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="container py-10 sm:py-16">
        <div className="mx-auto max-w-3xl rounded-3xl border border-brand-border bg-white p-6 shadow-sm sm:p-10">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-yellow/25 text-brand-navy"><Gift aria-hidden="true" /></span>
          <p className="mt-5 text-sm font-bold text-brand-blue">مميزات عمران تويز</p>
          <h1 className="mt-2 text-3xl font-black text-brand-navy">مزايا وعروض مخصوصة لعملاء عمران تويز</h1>
          <p className="mt-4 leading-8 text-brand-muted">{REWARDS_INTRO}</p>
          <p className="mt-3 leading-8 text-brand-muted">المزايا اللي بنشتغل عليها مكتوبة هنا بنفس الشروط اللي بتتطبق في الفرع، ومن غير أي وعود مش متفق عليها.</p>
        </div>

        <section aria-labelledby="rewards-benefits-title" className="mx-auto mt-8 max-w-5xl sm:mt-12">
          <h2 id="rewards-benefits-title" className="flex items-center gap-2 text-2xl font-black text-brand-navy sm:text-3xl"><Sparkles aria-hidden="true" size={22} className="text-brand-yellow" /> المزايا المتاحة دلوقتي</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {BENEFITS.map(benefit => (
              <article key={benefit.title} className="flex h-full flex-col rounded-3xl border border-brand-border bg-white p-5 shadow-sm">
                <h3 className="flex items-start gap-2 text-lg font-black text-brand-navy"><BadgeCheck aria-hidden="true" size={20} className="mt-0.5 shrink-0 text-emerald-600" />{benefit.title}</h3>
                <p className="mt-3 flex-1 text-sm font-semibold leading-7 text-brand-muted">{benefit.body}</p>
                <Link href={benefit.href} className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl border border-brand-blue/35 px-4 py-2 text-sm font-black text-brand-blue transition hover:bg-brand-sky focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-blue">{benefit.cta}</Link>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="rewards-steps-title" className="mx-auto mt-8 max-w-5xl sm:mt-12">
          <h2 id="rewards-steps-title" className="text-2xl font-black text-brand-navy sm:text-3xl">إزاي تعرف السعر والعرض؟</h2>
          <ol className="mt-5 grid gap-3 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step} className="rounded-2xl border border-brand-border bg-brand-surface p-5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand-navy text-sm font-black text-white">{index + 1}</span>
                <p className="mt-3 text-sm font-semibold leading-7 text-brand-ink">{step}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto mt-8 max-w-5xl rounded-3xl border border-brand-border bg-white p-6 shadow-sm sm:mt-12 sm:p-8">
          <h2 className="text-xl font-black text-brand-navy sm:text-2xl">محتاج تعرف عرض معين؟</h2>
          <p className="mt-3 max-w-2xl text-sm font-semibold leading-7 text-brand-muted">ابعتلنا على واتساب واكتب اسم المنتج أو كوده، وهنقولك السعر والتوفر وأي عرض ساري عليه في نفس الوقت.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            {whatsappHref && (
              <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-whatsapp px-5 py-3 text-sm font-black text-white"><MessageCircle aria-hidden="true" size={19} /> اسأل على واتساب</a>
            )}
            <Link href="/products" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-brand-border px-5 py-3 text-sm font-black text-brand-blue transition hover:bg-brand-sky focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-blue">تصفح المنتجات</Link>
          </div>
          <nav aria-label="روابط داخلية" className="mt-6 flex flex-wrap gap-4 border-t border-brand-border pt-5 text-sm font-black text-brand-blue">
            <Link href="/vip">برنامج Omran VIP</Link>
            <Link href="/vip/terms">شروط استخدام الكروت</Link>
            <Link href="/guides">أدلة الاختيار</Link>
          </nav>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
