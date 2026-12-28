// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PUBLIC_PRODUCTS_SNAPSHOT } from "./lib/publicProductsSnapshot";
import { getProductContent, buildProductMetaDescription } from "@shared/productContent";
import { SITE_PAGES } from "@shared/sitePages";
import { CATEGORY_CHECKLISTS, CATEGORY_PAGES, categoryPath, categorySlugForLabel } from "@shared/categoryContent";
import { GUIDES, guidePath } from "@shared/guidesContent";
import { buildSitemapEntries } from "@shared/sitemap";
import {
  PUBLIC_PAGE_SEO,
  renderStaticSeoShell,
  renderProductSeoShell,
  renderCategorySeoShell,
} from "../../scripts/static-seo-shell.mjs";

const shell = readFileSync(new URL("../index.html", import.meta.url), "utf8");
const wordCount = (value: string) => (value.match(/[A-Za-z0-9\u0600-\u06FF]+/g) ?? []).length;

describe("محتوى صفحات المنتجات", () => {
  it("كل منتج منشور له محتوى كامل، ومفيش منتج منشور بدون نص", () => {
    for (const product of PUBLIC_PRODUCTS_SNAPSHOT) {
      const content = getProductContent(product.id);
      expect(content, product.id).not.toBeNull();
      const words = wordCount([content!.about, content!.suits, content!.use, content!.inside, content!.tip].join(" "));
      expect(words, `${product.id} كلمات`).toBeGreaterThanOrEqual(45);
      expect(content!.facts.length, `${product.id} حقائق`).toBeGreaterThan(0);
    }
  });

  it("لا يوجد وصفان متطابقان بين المنتجات (إصلاح التكرار)", () => {
    const abouts = new Map<string, string>();
    for (const product of PUBLIC_PRODUCTS_SNAPSHOT) {
      const content = getProductContent(product.id)!;
      const previous = abouts.get(content.about);
      expect(previous, `تكرار بين ${product.id} و${previous}`).toBeUndefined();
      abouts.set(content.about, product.id);
    }
  });

  it("وصف الميتا لكل منتج فريد وطوله داخل الحد", () => {
    const seen = new Map<string, string>();
    for (const product of PUBLIC_PRODUCTS_SNAPSHOT) {
      const meta = buildProductMetaDescription(product.id, product.description);
      expect(meta.length, product.id).toBeLessThanOrEqual(158);
      expect(meta.endsWith(" "), product.id).toBe(false);
      const previous = seen.get(meta);
      expect(previous, `ميتا مكرر بين ${product.id} و${previous}`).toBeUndefined();
      seen.set(meta, product.id);
    }
  });

  it("HTML الأول لصفحة المنتج فيه الأقسام وبيانات المنتج ورابط التصنيف", () => {
    const product = PUBLIC_PRODUCTS_SNAPSHOT[0];
    const html = renderProductSeoShell(shell, product, "toys", [], (item: { id: string }) => item.id);
    const content = getProductContent(product.id)!;
    for (const heading of ["عن المنتج", "لمين مناسب", "إمتى وإزاي تستخدمه", "إيه اللي جواه", "قبل ما تطلب", "بيانات المنتج"]) {
      expect(html, heading).toContain(heading);
    }
    expect(html).toContain(content.about.slice(0, 30));
    const slug = categorySlugForLabel(product.category);
    if (slug) expect(html).toContain(categoryPath(slug));
    expect(html).not.toMatch(/\d+\s*(جنيه|ج\.م)/);
  });
});

describe("الصفحات التعريفية والسياسات", () => {
  it("كل صفحة لها عنوان ووصف داخل الحدود ومحتوى حقيقي", () => {
    for (const [route, page] of Object.entries(SITE_PAGES)) {
      expect(page.title.length, route).toBeLessThanOrEqual(70);
      expect(page.description.length, route).toBeLessThanOrEqual(160);
      expect(page.sections.length, route).toBeGreaterThanOrEqual(3);
      const words = wordCount([page.intro, ...page.sections.flatMap(section => [...(section.paragraphs ?? []), ...(section.bullets ?? [])])].join(" "));
      expect(words, route).toBeGreaterThanOrEqual(120);
      expect(PUBLIC_PAGE_SEO[route], route).toBeTruthy();
    }
  });

  it("HTML الأول لكل صفحة يحتوي كل عناوين الأقسام ونصها", () => {
    for (const [route, page] of Object.entries(SITE_PAGES)) {
      const html = renderStaticSeoShell(shell, route);
      expect(html, route).toContain(page.h1);
      for (const section of page.sections) {
        expect(html, `${route} · ${section.heading}`).toContain(section.heading);
      }
      expect(html, route).not.toMatch(/محتاج تأكيد/);
    }
  });

  it("سياسة الاستبدال مبنية على المدد القانونية المطلوبة", () => {
    const returns = SITE_PAGES["/returns"];
    const text = [returns.intro, ...returns.sections.flatMap(section => [...(section.paragraphs ?? []), ...(section.bullets ?? [])])].join(" ");
    expect(text).toContain("14 يوم");
    expect(text).toContain("30 يوم");
    expect(text).toContain("181");
  });
});

describe("صفحات التصنيفات", () => {
  it("كل تصنيف موجود في الكتالوج المنشور له صفحة تصنيف", () => {
    for (const product of PUBLIC_PRODUCTS_SNAPSHOT) {
      expect(categorySlugForLabel(product.category), product.id).not.toBeNull();
    }
    for (const page of CATEGORY_PAGES) {
      expect(page.intro.length, page.slug).toBeGreaterThan(80);
      expect(wordCount(page.intro + " " + page.guide), page.slug).toBeGreaterThanOrEqual(60);
    }
  });

  it("HTML الأول لصفحة التصنيف يسرد منتجاتها المنشورة", () => {
    const page = CATEGORY_PAGES[0];
    const products = PUBLIC_PRODUCTS_SNAPSHOT.filter(product => categorySlugForLabel(product.category) === page.slug);
    const html = renderCategorySeoShell(shell, page, PUBLIC_PRODUCTS_SNAPSHOT, (item: { id: string }) => item.id);
    expect(products.length).toBeGreaterThan(0);
    expect(html).toContain(page.name);
    expect(html).toContain(products[0].name);
    // ItemList mirrors the visible published list exactly, with no
    // Offer/price/availability claim (WhatsApp confirms those).
    const match = html.match(/id="omran-category-jsonld"[^>]*>([^<]+)</);
    expect(match, "category ItemList missing").toBeTruthy();
    const itemList = JSON.parse(match![1]);
    expect(itemList["@type"]).toBe("ItemList");
    expect(itemList.numberOfItems).toBe(products.length);
    expect(itemList.itemListElement.map((item: { name: string }) => item.name))
      .toEqual(products.map(product => product.name));
    expect(match![1]).not.toMatch(/Offer|offers|price|availability|InStock/);
    expect(html).toContain("السعر النهائي والكمية المتاحة وتفاصيل الطلب بيتأكدوا عبر واتساب");
  });
});

describe("خريطة الموقع تشمل الصفحات الجديدة", () => {
  it("تضم صفحات التعريف والسياسات وكل التصنيفات", () => {
    const entries = buildSitemapEntries(PUBLIC_PRODUCTS_SNAPSHOT).map(entry => entry.loc);
    for (const route of Object.keys(SITE_PAGES)) expect(entries).toContain("https://omrantoys.store" + route);
    for (const page of CATEGORY_PAGES) expect(entries).toContain("https://omrantoys.store" + categoryPath(page.slug));
  });
});

describe("أدلة الاختيار الأصلية", () => {
  it("10 أدلة فريدة بمحتوى عملي وروابط تصنيفات حقيقية", () => {
    expect(GUIDES).toHaveLength(10);
    expect(new Set(GUIDES.map(guide => guide.slug)).size).toBe(10);
    expect(new Set(GUIDES.map(guide => guide.title)).size).toBe(10);
    const categorySlugs = new Set(CATEGORY_PAGES.map(page => page.slug));
    for (const guide of GUIDES) {
      const words = wordCount([guide.intro, ...guide.sections.flatMap(section => [...(section.paragraphs ?? []), ...(section.bullets ?? [])])].join(" "));
      expect(words, guide.slug).toBeGreaterThanOrEqual(180);
      expect(guide.description.length, guide.slug).toBeLessThanOrEqual(160);
      expect(guide.relatedCategories.length, guide.slug).toBeGreaterThan(0);
      for (const slug of guide.relatedCategories) expect(categorySlugs.has(slug), slug).toBe(true);
      const html = renderStaticSeoShell(shell, guidePath(guide.slug));
      expect(html, guide.slug).toContain(guide.title);
      expect(html, guide.slug).toContain('rel="canonical" href="https://omrantoys.store' + guidePath(guide.slug) + '"');
      expect(html, guide.slug).not.toMatch(/\d+\s*(جنيه|ج\.م)/);
    }
    const index = renderStaticSeoShell(shell, "/guides");
    for (const guide of GUIDES) expect(index).toContain(guidePath(guide.slug));
  });

  it("كل تصنيف له قائمة تحقق وروابط أدلة في HTML الأول", () => {
    for (const page of CATEGORY_PAGES) {
      expect(CATEGORY_CHECKLISTS[page.slug]?.length, page.slug).toBeGreaterThanOrEqual(4);
    }
    const page = CATEGORY_PAGES.find(item => item.slug === "remot-control")!;
    const html = renderCategorySeoShell(shell, page, PUBLIC_PRODUCTS_SNAPSHOT, (item: { id: string }) => item.id);
    expect(html).toContain(CATEGORY_CHECKLISTS[page.slug][0]);
    expect(html).toContain("/guides/remote-control-cars-buying-guide");
  });

  it("خريطة الموقع تضم الأدلة والخصوصية تفصح عن AdSense", () => {
    const entries = buildSitemapEntries(PUBLIC_PRODUCTS_SNAPSHOT).map(entry => entry.loc);
    expect(entries).toContain("https://omrantoys.store/guides");
    for (const guide of GUIDES) expect(entries).toContain("https://omrantoys.store" + guidePath(guide.slug));
    const privacy = JSON.stringify(SITE_PAGES["/privacy"]);
    expect(privacy).toContain("Google AdSense");
    expect(privacy).toContain("ملفات تعريف الارتباط");
  });
});
