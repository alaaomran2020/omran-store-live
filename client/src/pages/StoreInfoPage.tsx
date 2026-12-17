import { SeoMetadata } from "@/components/SeoMetadata";
import AnnouncementBar from "@/components/AnnouncementBar";
import BrandHeader from "@/components/BrandHeader";
import SiteFooter from "@/components/SiteFooter";
import { MAIN_CONTENT_ID } from "@/lib/a11y";
import { getSitePage } from "@shared/sitePages";

/**
 * صفحة تعريفية أو سياسة (من نحن، تواصل، الشحن، الاستبدال، الخصوصية، الشروط).
 * النص كله من `shared/sitePages.js` — نفس المصدر الذي يبني HTML الأول.
 */
export default function StoreInfoPage({ path }: { path: string }) {
  const page = getSitePage(path);
  if (!page) return null;

  return (
    <div dir="rtl" className="min-h-screen bg-brand-cream text-brand-ink">
      <SeoMetadata path={path} title={page.title} description={page.description} />
      <AnnouncementBar />
      <BrandHeader />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="container py-10 sm:py-16">
        <div className="mx-auto max-w-3xl rounded-3xl border border-brand-border bg-white p-6 shadow-sm sm:p-10">
          <nav aria-label="مسار التصفح" className="text-xs font-bold text-brand-muted">
            <a href="/" className="text-brand-blue">الرئيسية</a> · <span>{page.h1}</span>
          </nav>
          <h1 className="mt-3 text-3xl font-black text-brand-navy">{page.h1}</h1>
          <p className="mt-4 leading-8 text-brand-muted">{page.intro}</p>

          {page.sections.map(section => (
            <section key={section.heading} className="mt-7">
              <h2 className="text-lg font-extrabold text-brand-navy">{section.heading}</h2>
              {section.paragraphs?.map(text => (
                <p key={text.slice(0, 40)} className="mt-2 leading-8 text-brand-muted">{text}</p>
              ))}
              {section.bullets?.length ? (
                <ul className="mt-2 list-disc space-y-1.5 pr-5 leading-8 text-brand-muted">
                  {section.bullets.map(item => <li key={item.slice(0, 40)}>{item}</li>)}
                </ul>
              ) : null}
            </section>
          ))}

          <nav aria-label="روابط داخلية" className="mt-9 flex flex-wrap gap-x-3 gap-y-2 border-t border-brand-border pt-5 text-sm font-bold">
            <a href="/products" className="text-brand-blue">تصفح لعب الأطفال</a>
            <a href="/about" className="text-brand-blue">من نحن</a>
            <a href="/contact" className="text-brand-blue">تواصل معنا</a>
            <a href="/shipping" className="text-brand-blue">الشحن والتوصيل</a>
            <a href="/returns" className="text-brand-blue">الاستبدال والاسترجاع</a>
            <a href="/privacy" className="text-brand-blue">الخصوصية</a>
            <a href="/terms" className="text-brand-blue">الشروط</a>
          </nav>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
