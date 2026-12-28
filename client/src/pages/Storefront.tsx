import BrandHeader from "@/components/BrandHeader";
import HomeHero from "@/components/HomeHero";
import HomeProductShowcase from "@/components/HomeProductShowcase";
import SiteFooter from "@/components/SiteFooter";
import AnnouncementBar from "@/components/AnnouncementBar";
import { MAIN_CONTENT_ID } from "@/lib/a11y";
import { GUIDES, guidePath } from "@shared/guidesContent";

export default function Storefront() {
  return (
    <div dir="rtl" className="min-h-screen bg-brand-cream text-brand-ink">
      <AnnouncementBar />
      <BrandHeader />
      <main id={MAIN_CONTENT_ID} tabIndex={-1}>
        <HomeHero />
        <HomeProductShowcase />
        <section aria-label="أدلة اختيار الألعاب" className="container py-10 sm:py-14">
          <h2 className="text-2xl font-black text-brand-navy">اختار اللعبة الصح قبل ما تطلب</h2>
          <p className="mt-3 max-w-3xl leading-8 text-brand-muted">
            أدلة عملية من شركة عمران التجارية عن العمر والسلامة والمساحة والبطارية وتشكيلة الجملة وفوانيس ومفارش رمضان. أي معلومة خاصة بمنتج تُراجع من صفحته وعبوته وتُؤكد عبر واتساب قبل الشراء.
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GUIDES.slice(0, 6).map(guide => (
              <article key={guide.slug} className="rounded-3xl border border-brand-border bg-white p-5 shadow-sm">
                <h3 className="font-extrabold leading-8 text-brand-navy">
                  <a href={guidePath(guide.slug)} className="hover:text-brand-blue">{guide.title}</a>
                </h3>
                <p className="mt-2 text-sm leading-7 text-brand-muted">{guide.description}</p>
              </article>
            ))}
          </div>
          <a href="/guides" className="mt-6 inline-flex min-h-11 items-center font-bold text-brand-blue">كل أدلة الاختيار</a>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
