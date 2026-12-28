/**
 * OMRAN TOYS — توليد sitemap.xml للواجهة الثابتة.
 *
 * مبادئ التنفيذ:
 *   1. روابط حقيقية فقط: المسارات الثابتة العامة + روابط المنتجات المنشورة
 *      (عبر نفس قاعدة النشر active + PUBLISHED + PASS المعتمدة في `shared/products`).
 *   2. لا search/filter URLs: حالة الفلتر والفرز والبحث مؤقتة في الواجهة،
 *      ولا تدخل sitemap إطلاقًا — رابط المنتج الوحيد هو `/products/p/<id>` or `/popup/p/<id>`.
 *   3. لا admin ولا مسارات داخلية/تجريبية.
 *   4. لا `lastmod` مطلقًا: لا يوجد timestamp موثوق للتعديل في الكتالوج
 *      (تاريخ البناء ليس تاريخ تعديل)، فالأمانة توجب حذفه بدل اختلاقه.
 */

import { isPubliclyVisible, type Product } from "./products";
import { SITE_ORIGIN } from "./site";
import { isPopUpProduct, type ProductCatalog } from "./productCatalog";
import { productPagePath, type ProductSegmentSource } from "./productPaths";
import { CATEGORY_PAGES, categoryPath } from "./categoryContent.js";
import { GUIDES, guidePath } from "./guidesContent.js";

export type SitemapEntry = {
  loc: string;
  priority: number;
};

/**
 * المسارات الثابتة العامة القابلة للفهرسة (لا تشمل admin/تجارب/staff).
 * `/popup` و`/popup/videos` خارج الخريطة: القسم بلا منتجات منشورة حاليًا،
 * والصفحة تبقى متاحة ومربوطة من الرئيسية، لكنها لا تُقدَّم كمحتوى مفهرس.
 */
export const STATIC_SITEMAP_ENTRIES: readonly SitemapEntry[] = [
  { loc: "/", priority: 1.0 },
  { loc: "/products", priority: 0.9 },
  // صفحات التصنيفات: نص حقيقي لكل قسم + قائمة منتجاته المنشورة.
  ...CATEGORY_PAGES.map(page => ({ loc: categoryPath(page.slug), priority: 0.8 })),
  // صفحات التعريف والسياسات: محتوى دائم ومهم لثقة الزائر.
  { loc: "/guides", priority: 0.8 },
  ...GUIDES.map(guide => ({ loc: guidePath(guide.slug), priority: 0.7 })),
  { loc: "/about", priority: 0.7 },
  { loc: "/contact", priority: 0.7 },
  { loc: "/shipping", priority: 0.6 },
  { loc: "/returns", priority: 0.6 },
  { loc: "/privacy", priority: 0.5 },
  { loc: "/terms", priority: 0.5 },
  { loc: "/rewards", priority: 0.7 },
  { loc: "/vip", priority: 0.7 },
  { loc: "/vip/terms", priority: 0.5 },
  { loc: "/vip/privacy", priority: 0.5 },
] as const;

export function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/** رابط ثابت للمنتج داخل كتالوج معين — التمثيل canonical الوحيد لرابط منتج. */
export function productSitemapPath(
  product: ProductSegmentSource | string,
  catalog: ProductCatalog
): string {
  return productPagePath(product, catalog);
}

/**
 * يبني قائمة المداخل (ثابتة + منتجات) مع إزاحة المكرر، ويرفض أي رابط لا يجتاز
 * بوابات السلامة: منتج غير منشور / معرف فارغ / اسم فارغ.
 */
export function buildSitemapEntries(
  products: readonly Product[],
  origin: string = SITE_ORIGIN
): SitemapEntry[] {
  const entries: SitemapEntry[] = [];
  const seen = new Set<string>();

  const add = (loc: string, priority: number) => {
    const full = `${origin}${loc}`;
    if (seen.has(full)) return;
    seen.add(full);
    entries.push({ loc: full, priority });
  };

  for (const entry of STATIC_SITEMAP_ENTRIES) add(entry.loc, entry.priority);

  for (const product of products) {
    if (!isPubliclyVisible(product)) continue;
    // معرّف داخلي موجود (سلامة بيانات) واسم مقروء (مصدر الرابط) — وإلا فلا رابط.
    if (!product.id.trim() || !product.name.trim()) continue;
    const catalog: ProductCatalog = isPopUpProduct(product) ? "popup" : "toys";
    add(productSitemapPath(product, catalog), 0.6);
  }

  return entries;
}

/** يحول المداخل إلى sitemap.xml صالح (UTF-8، بدون lastmod). */
export function buildSitemapXml(entries: readonly SitemapEntry[], origin: string = SITE_ORIGIN): string {
  const urls = entries
    .map(entry =>
      [
        "  <url>",
        `    <loc>${escapeXml(entry.loc)}</loc>`,
        `    <priority>${entry.priority.toFixed(1)}</priority>`,
        "  </url>",
      ].join("\n")
    )
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    "<!--",
    "  خريطة الموقع — توليد آلي من الكتالوج المعتمد وقت البناء",
    "  (scripts/generate-sitemap.mjs + vite plugin). لا يحتوي search/filter ولا مسارات داخلية،",
    "  وبدون تاريخ تعديل لأنه لا يوجد timestamp موثوق. النطاق الأساسي الوحيد:",
    `  ${origin}`,
    "-->",
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    urls,
    "</urlset>",
    "",
  ].join("\n");
}

export function buildSitemap(
  products: readonly Product[],
  origin: string = SITE_ORIGIN
): { xml: string; entries: SitemapEntry[] } {
  const entries = buildSitemapEntries(products, origin);
  return { xml: buildSitemapXml(entries, origin), entries };
}
