import { useMemo } from "react";
import { CategoryStructuredData, SeoMetadata } from "@/components/SeoMetadata";
import AnnouncementBar from "@/components/AnnouncementBar";
import BrandHeader from "@/components/BrandHeader";
import SiteFooter from "@/components/SiteFooter";
import { ProductCard } from "@/components/ProductCard";
import { MAIN_CONTENT_ID } from "@/lib/a11y";
import { getInitialProductsSnapshot, type Product } from "@/lib/productsClient";
import { productPagePath } from "@shared/productPaths";
import { CATEGORY_CHECKLISTS, CATEGORY_PAGES, categorySlugForLabel, getCategoryPage } from "@shared/categoryContent";
import { GUIDES, guidePath } from "@shared/guidesContent";
import NotFound from "@/pages/NotFound";

/**
 * صفحة تصنيف: نص القسم الحقيقي + منتجاته المنشورة، بنفس مصدر المحتوى المستخدم
 * في HTML الأول (`shared/categoryContent.js`).
 */
export default function CategoryPage({ slug }: { slug: string }) {
  const page = getCategoryPage(slug);
  const products = useMemo(() => {
    if (!page) return [] as Product[];
    return getInitialProductsSnapshot().products.filter(
      product => categorySlugForLabel(product.category) === page.slug
    );
  }, [page]);

  if (!page) return <NotFound />;

  return (
    <div dir="rtl" className="min-h-screen bg-brand-cream text-brand-ink">
      <SeoMetadata
        path={`/categories/${page.slug}`}
        title={`${page.name} | عمران تويز - شركة عمران التجارية`}
        description={page.short}
      />
      <CategoryStructuredData name={page.name} path={`/categories/${page.slug}`} products={products} />
      <AnnouncementBar />
      <BrandHeader />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="container py-10 sm:py-14">
        <nav aria-label="مسار التصفح" className="text-xs font-bold text-brand-muted">
          <a href="/" className="text-brand-blue">الرئيسية</a> · <a href="/products" className="text-brand-blue">لعب الأطفال</a> · <span>{page.name}</span>
        </nav>
        <h1 className="mt-3 text-3xl font-black text-brand-navy">{page.name}</h1>
        <p className="mt-3 max-w-3xl leading-8 text-brand-muted">{page.intro}</p>

        <section aria-label="قبل ما تطلب" className="mt-6 max-w-3xl rounded-2xl border border-brand-border bg-white p-4">
          <h2 className="text-lg font-extrabold text-brand-navy">قبل ما تطلب من القسم ده</h2>
          <p className="mt-2 leading-8 text-brand-muted">{page.guide}</p>
          <ul className="mt-3 list-disc space-y-1.5 pr-5 leading-8 text-brand-muted">
            {(CATEGORY_CHECKLISTS[page.slug] ?? []).map(item => <li key={item}>{item}</li>)}
          </ul>
          <nav aria-label="أدلة مرتبطة" className="mt-4 flex flex-wrap gap-x-3 gap-y-2 text-sm font-bold">
            {GUIDES.filter(guide => guide.relatedCategories.includes(page.slug)).map(guide => (
              <a key={guide.slug} href={guidePath(guide.slug)} className="text-brand-blue">{guide.title}</a>
            ))}
          </nav>
        </section>

        <section aria-label="منتجات القسم" className="mt-8">
          <h2 className="text-xl font-extrabold text-brand-navy">منتجات القسم المنشورة ({products.length})</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {products.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenDetails={() => { window.location.href = productPagePath(product, "toys"); }}
              />
            ))}
          </div>
        </section>

        <section aria-label="إزاي تطلب" className="mt-8 max-w-3xl rounded-2xl border border-brand-border bg-white p-4">
          <h2 className="text-lg font-extrabold text-brand-navy">إزاي تطلب</h2>
          <p className="mt-2 leading-8 text-brand-muted">
            السعر النهائي والكمية المتاحة وتفاصيل الطلب بيتأكدوا عبر واتساب قبل إتمام الطلب، وطلبات الجملة بتتنسق حسب عدد الكراتين أو الدستات الموضح في صفحة كل منتج.
            ابعت اسم المنتج أو صورته على واتساب 01555570269، وفريق المتجر بيأكدلك السعر النهائي والكمية وتفاصيل الطلب وطريقة الاستلام أو التوصيل.
          </p>
        </section>

        <nav aria-label="تصنيفات أخرى" className="mt-8 flex flex-wrap gap-x-3 gap-y-2 text-sm font-bold">
          {CATEGORY_PAGES.filter(other => other.slug !== page.slug).map(other => (
            <a key={other.slug} href={`/categories/${other.slug}`} className="text-brand-blue">{other.name}</a>
          ))}
        </nav>
      </main>
      <SiteFooter />
    </div>
  );
}
