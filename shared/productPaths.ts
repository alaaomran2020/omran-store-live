/**
 * Single canonical route for approved product detail pages, on both JS and first HTML response.
 *
 * الرابط المقروء: مقطع من اسم المنتج (`/products/p/<اسم-المنتج>`) بدل المعرّف
 * الداخلي (`OMR-INTAKE-20261120-15`). المعرّف يبقى في نموذج البيانات ولا يظهر
 * للعميل، وأي رابط قديم بالمعرّف يُحوَّل إلى الرابط المقروء بدل كسره.
 */
import type { ProductCatalog } from "./productCatalog";

/** أقصى طول لمقطع الرابط قبل الترميز، ليبقى الرابط قابلًا للنسخ والمشاركة. */
export const PRODUCT_SLUG_MAX_LENGTH = 64;

/** التشكيل والتطويل لا يضيفان معنى في الرابط، وحذفهما يثبّت شكل المقطع. */
const ARABIC_MARKS = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
const APOSTROPHES = /['’‘`´"“”«»]/g;

/**
 * مقطع مقروء من اسم المنتج: حروف (عربية/لاتينية) وأرقام فقط بفاصل "-".
 * حتمي: نفس الاسم ⇒ نفس المقطع، بلا معرّف داخلي ولا تاريخ إدخال.
 */
export function productSlugFromName(name: string): string {
  const slug = (name ?? "")
    .normalize("NFKC")
    .replace(ARABIC_MARKS, "")
    .replace(APOSTROPHES, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
  if (slug.length <= PRODUCT_SLUG_MAX_LENGTH) return slug;
  const cut = slug.slice(0, PRODUCT_SLUG_MAX_LENGTH);
  const lastDash = cut.lastIndexOf("-");
  return (lastDash > PRODUCT_SLUG_MAX_LENGTH * 0.5 ? cut.slice(0, lastDash) : cut).replace(/-+$/, "");
}

export type ProductSegmentSource = { id: string; name?: string | null };

/** مقطع رابط المنتج: من الاسم، ويرجع للمعرّف فقط إذا كان الاسم فارغًا. */
export function productSlug(product: ProductSegmentSource): string {
  return productSlugFromName(product.name ?? "") || product.id.trim();
}

function catalogSection(catalog: ProductCatalog): "/products" | "/popup" {
  return catalog === "popup" ? "/popup" : "/products";
}

export function productPagePath(product: ProductSegmentSource | string, catalog: ProductCatalog): string {
  const segment = typeof product === "string" ? product.trim() : productSlug(product);
  return `${catalogSection(catalog)}/p/${encodeURIComponent(segment)}`;
}

/** المقطع الخام (بعد فك الترميز) من المسار الحالي، أو null إذا لم يكن مسار منتج. */
export function productSegmentFromPath(pathname: string, catalog: ProductCatalog): string | null {
  const prefix = `${catalogSection(catalog)}/p/`;
  if (!pathname.startsWith(prefix)) return null;
  const encoded = pathname.slice(prefix.length);
  if (!encoded || encoded.includes("/")) return null;
  try {
    const segment = decodeURIComponent(encoded).trim();
    return segment || null;
  } catch {
    return null;
  }
}

export type ProductSegmentResolution<T extends ProductSegmentSource> =
  | { kind: "found"; product: T; canonicalPath: string }
  | { kind: "legacy"; product: T; canonicalPath: string }
  | { kind: "missing" };

/**
 * يحل مقطع الرابط إلى منتج: المقطع المقروء أولًا، ثم المعرّف الداخلي
 * (روابط قديمة) ليعاد توجيهها إلى الرابط المقروء بدل كسرها.
 */
export function resolveProductSegment<T extends ProductSegmentSource>(
  segment: string,
  products: readonly T[],
  catalog: ProductCatalog
): ProductSegmentResolution<T> {
  const target = segment.trim();
  if (!target) return { kind: "missing" };
  const lowered = target.toLowerCase();
  const bySlug = products.find(product => productSlug(product).toLowerCase() === lowered);
  if (bySlug) return { kind: "found", product: bySlug, canonicalPath: productPagePath(bySlug, catalog) };
  const byId = products.find(product => product.id.trim() === target);
  if (byId) return { kind: "legacy", product: byId, canonicalPath: productPagePath(byId, catalog) };
  return { kind: "missing" };
}

/** أزواج التوجيه الدائم (301) من رابط المعرّف القديم إلى الرابط المقروء. */
export function legacyProductRedirects<T extends ProductSegmentSource>(
  products: readonly T[],
  catalog: ProductCatalog
): { from: string; to: string }[] {
  return products
    .filter(product => productSlug(product) !== product.id.trim())
    .map(product => ({
      from: `${catalogSection(catalog)}/p/${encodeURIComponent(product.id.trim())}`,
      to: productPagePath(product, catalog),
    }));
}
