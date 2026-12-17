/** محتوى صفحة المنتج المشترك بين HTML الأول وواجهة React. */
export type ProductContentFact = readonly [label: string, value: string];

export type ProductContent = {
  /** نبذة عن المنتج نفسه. */
  readonly about: string;
  /** لمين مناسب. */
  readonly suits: string;
  /** إمتى وإزاي يُستخدم. */
  readonly use: string;
  /** إيه اللي جواه. */
  readonly inside: string;
  /** نصيحة قبل الشراء. */
  readonly tip: string;
  /** تفاصيل مذكورة في بيانات المنتج فقط. */
  readonly facts: readonly ProductContentFact[];
};

export declare const PRODUCT_CONTENT: Readonly<Record<string, ProductContent>>;
export declare function getProductContent(id: string): ProductContent | null;
export declare function buildProductMetaDescription(id: string, fallback?: string): string;
