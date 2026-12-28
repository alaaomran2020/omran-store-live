export type GuideSection = {
  readonly heading: string;
  readonly paragraphs?: readonly string[];
  readonly bullets?: readonly string[];
};
export type Guide = {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly intro: string;
  readonly relatedCategories: readonly string[];
  readonly sections: readonly GuideSection[];
};
export declare const GUIDES_INDEX: {
  readonly title: string;
  readonly description: string;
  readonly h1: string;
  readonly intro: string;
};
export declare const GUIDES: readonly Guide[];
export declare function getGuide(slug: string): Guide | null;
export declare function guidePath(slug: string): string;
