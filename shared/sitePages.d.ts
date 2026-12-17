/** محتوى الصفحات التعريفية والسياسات المشترك بين HTML الأول وواجهة React. */
export type SitePageSection = {
  readonly heading: string;
  readonly paragraphs?: readonly string[];
  readonly bullets?: readonly string[];
};

export type SitePage = {
  readonly title: string;
  readonly description: string;
  readonly h1: string;
  readonly intro: string;
  readonly sections: readonly SitePageSection[];
};

export declare const SITE_PAGES: Readonly<Record<string, SitePage>>;
export declare function getSitePage(path: string): SitePage | null;
