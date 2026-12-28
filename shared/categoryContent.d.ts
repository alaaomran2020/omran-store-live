/** صفحات التصنيفات المشتركة بين HTML الأول وواجهة React. */
export type CategoryPage = {
  readonly slug: string;
  readonly name: string;
  readonly match: readonly string[];
  readonly short: string;
  readonly intro: string;
  readonly guide: string;
};

export declare const CATEGORY_PAGES: readonly CategoryPage[];
export declare function categorySlugForLabel(label: string): string | null;
export declare function getCategoryPage(slug: string): CategoryPage | null;
export declare function categoryPath(slug: string): string;
export declare const CATEGORY_CHECKLISTS: Readonly<Record<string, readonly string[]>>;
