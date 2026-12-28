import { SeoMetadata } from "@/components/SeoMetadata";
import AnnouncementBar from "@/components/AnnouncementBar";
import BrandHeader from "@/components/BrandHeader";
import SiteFooter from "@/components/SiteFooter";
import { MAIN_CONTENT_ID } from "@/lib/a11y";
import { CATEGORY_PAGES } from "@shared/categoryContent";
import { GUIDES, GUIDES_INDEX, getGuide, guidePath } from "@shared/guidesContent";
import NotFound from "@/pages/NotFound";

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div dir="rtl" className="min-h-screen bg-brand-cream text-brand-ink">
      <AnnouncementBar />
      <BrandHeader />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="container py-10 sm:py-14">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

export function GuidesIndexPage() {
  return (
    <Shell>
      <SeoMetadata path="/guides" title={GUIDES_INDEX.title} description={GUIDES_INDEX.description} />
      <nav aria-label="مسار التصفح" className="text-xs font-bold text-brand-muted">
        <a href="/" className="text-brand-blue">الرئيسية</a> · <span>الأدلة</span>
      </nav>
      <h1 className="mt-3 text-3xl font-black text-brand-navy">{GUIDES_INDEX.h1}</h1>
      <p className="mt-4 max-w-3xl leading-8 text-brand-muted">{GUIDES_INDEX.intro}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {GUIDES.map(guide => (
          <article key={guide.slug} className="rounded-3xl border border-brand-border bg-white p-5 shadow-sm">
            <h2 className="text-lg font-extrabold leading-8 text-brand-navy">
              <a href={guidePath(guide.slug)} className="hover:text-brand-blue">{guide.title}</a>
            </h2>
            <p className="mt-2 leading-8 text-brand-muted">{guide.description}</p>
            <a href={guidePath(guide.slug)} className="mt-3 inline-flex min-h-11 items-center font-bold text-brand-blue">
              اقرأ الدليل
            </a>
          </article>
        ))}
      </div>
    </Shell>
  );
}

export function GuideDetailPage({ slug }: { slug: string }) {
  const guide = getGuide(slug);
  if (!guide) return <NotFound />;
  const related = CATEGORY_PAGES.filter(page => guide.relatedCategories.includes(page.slug));
  return (
    <Shell>
      <SeoMetadata path={guidePath(guide.slug)} title={`${guide.title} | عمران تويز`} description={guide.description} />
      <article className="mx-auto max-w-3xl rounded-3xl border border-brand-border bg-white p-6 shadow-sm sm:p-10">
        <nav aria-label="مسار التصفح" className="text-xs font-bold text-brand-muted">
          <a href="/" className="text-brand-blue">الرئيسية</a> · <a href="/guides" className="text-brand-blue">الأدلة</a> · <span>{guide.title}</span>
        </nav>
        <h1 className="mt-3 text-3xl font-black leading-snug text-brand-navy">{guide.title}</h1>
        <p className="mt-4 leading-8 text-brand-muted">{guide.intro}</p>
        {guide.sections.map(section => (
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
        <section aria-label="أقسام مرتبطة" className="mt-9 border-t border-brand-border pt-5">
          <h2 className="text-lg font-extrabold text-brand-navy">تصفح الأقسام المرتبطة</h2>
          <nav className="mt-3 flex flex-wrap gap-x-3 gap-y-2 text-sm font-bold">
            {related.map(page => (
              <a key={page.slug} href={`/categories/${page.slug}`} className="text-brand-blue">{page.name}</a>
            ))}
            <a href="/guides" className="text-brand-blue">كل الأدلة</a>
            <a href="/products" className="text-brand-blue">كل المنتجات</a>
          </nav>
          <p className="mt-4 leading-8 text-brand-muted">
            السعر النهائي والكمية المتاحة وتفاصيل الطلب بيتأكدوا عبر واتساب قبل إتمام الطلب.
          </p>
        </section>
      </article>
    </Shell>
  );
}
