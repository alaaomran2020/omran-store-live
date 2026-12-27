// @vitest-environment node
import { readFileSync } from "node:fs";
import { PUBLIC_PRODUCTS_SNAPSHOT } from "./lib/publicProductsSnapshot";
import { POPUP_PRODUCTS_SNAPSHOT } from "./lib/popupProductsSnapshot";
import { PRODUCT_META_DESCRIPTION_OVERRIDES } from "../../shared/productMetaDescriptions.js";
import { HOME_TITLE, HOME_DESCRIPTION } from "../../shared/site";
import { describe, it, expect } from "vitest";
import { PUBLIC_PAGE_SEO, renderStaticSeoShell, renderProductSeoShell, renderCatalogDiscoveryShell, selectHomeDiscoveryProducts } from "../../scripts/static-seo-shell.mjs";

const shell = readFileSync(new URL("../index.html", import.meta.url), "utf8");

function htmlEscaped(value) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function metaContentInHtml(html, attribute, name) {
  const pattern = new RegExp('<meta\\s+' + attribute + '="' + name + '"\\s+content="([^"]*)"', "i");
  return html.match(pattern)?.[1] ?? null;
}

describe("Cloudflare Pages static SEO shells", () => {

  it("keeps priority home and toy catalog metadata aligned across initial HTML and React", () => {
    expect(HOME_TITLE.length).toBeLessThanOrEqual(70);
    expect(HOME_DESCRIPTION.length).toBeLessThanOrEqual(160);
    expect(shell).toContain("<title>" + HOME_TITLE + "</title>");
    expect(shell).toContain('content="' + HOME_DESCRIPTION + '"');

    const catalog = PUBLIC_PAGE_SEO["/products"];
    expect(catalog.title.length).toBeLessThanOrEqual(70);
    expect(catalog.description.length).toBeLessThanOrEqual(160);
    const firstResponse = renderStaticSeoShell(shell, "/products");
    expect(firstResponse).toContain("<title>" + catalog.title + "</title>");
    expect(metaContentInHtml(firstResponse, "name", "description")).toBe(htmlEscaped(catalog.description));
    expect(metaContentInHtml(firstResponse, "property", "og:description")).toBe(htmlEscaped(catalog.description));
    expect(metaContentInHtml(firstResponse, "name", "twitter:description")).toBe(htmlEscaped(catalog.description));
    const spaListing = readFileSync(new URL("./pages/ProductsPage.tsx", import.meta.url), "utf8");
    expect(spaListing).toContain(JSON.stringify(catalog.title));
    expect(spaListing).toContain(JSON.stringify(catalog.description));

    const home = renderCatalogDiscoveryShell(shell, [], "home");
    const listing = renderCatalogDiscoveryShell(firstResponse, [], "toys");
    expect(home).toContain("<h1>لعب أطفال وهدايا في طنطا | عمران تويز</h1>");
    expect(listing).toContain("<h1>لعب أطفال في طنطا من شركة عمران التجارية</h1>");
    expect(home).toContain('href="/products"');
    expect(listing).toContain('href="/products"');
  });


  it("every approved product has a meaningful name, safe description and declared local image", () => {
    const products = [...PUBLIC_PRODUCTS_SNAPSHOT, ...POPUP_PRODUCTS_SNAPSHOT];
    expect(products.length).toBeGreaterThan(30);
    for (const product of products) {
      expect(product.name.trim().length, product.id).toBeGreaterThan(4);
      expect(product.description.trim().length, product.id).toBeGreaterThan(35);
      expect(product.processedImage, product.id).toMatch(/^\/products\//);
      expect(product.description, product.id).not.toMatch(/سعر\s+الجملة[^.!؟\n]*\d/u);
    }
  });

  it("preserves current featured links and adds distinct evergreen toy categories to home discovery", () => {
    const seasonal = Array.from({ length: 8 }, (_, i) => ({
      id: "OMR-RAM-" + (i + 1), name: "فانوس " + (i + 1),
      category: "فوانيس رمضان", rowIndex: 2000 + i,
    }));
    const evergreen = Array.from({ length: 9 }, (_, i) => ({
      id: "OMR-TOY-" + (i + 1), name: "لعبة " + (i + 1),
      category: "قسم " + (i === 8 ? 1 : i + 1), rowIndex: i,
    }));
    const popup = [{ id: "POP-BAL-001", name: "بالون", category: "بالونات" }];
    const selection = selectHomeDiscoveryProducts([...evergreen, ...seasonal], popup);
    expect(selection.slice(0, 8).map(x => x.id)).toEqual([...seasonal].reverse().map(x => x.id));
    expect(selection.slice(8, 16).map(x => x.id)).toEqual(evergreen.slice(0, 8).map(x => x.id));
    expect(selection.at(-1).id).toBe("POP-BAL-001");
    expect(new Set(selection.map(x => x.id)).size).toBe(selection.length);
    const html = renderCatalogDiscoveryShell(shell, selection, "home");
    expect(html).toContain('href="/products/p/OMR-RAM-8"');
    expect(html).toContain('href="/products/p/OMR-TOY-1"');
    expect(html).toContain('href="/popup/p/POP-BAL-001"');
  });

  it("includes crawlable product links on home, toys and POP UP without JS", () => {
    const toys = [{ id: "OMR-RAW-001", name: "محلول فقاعات صابون", processedImage: "/products/processed/generated/product-omr-raw-001-main.webp" }];
    const popup = [{ id: "POP-BAL-US-100", name: "بالونات للمناسبات", processedImage: "/products/popup/pop-bal-us-100-catalog-v2.webp" }];
    const home = renderCatalogDiscoveryShell(shell, [...toys, ...popup], "home");
    expect(home).toContain('<div id="root"><main');
    expect(home).toContain('href="/products/p/OMR-RAW-001"');
    expect(home).toContain('href="/popup/p/POP-BAL-US-100"');
    expect(home).toContain('alt="محلول فقاعات صابون"');
    expect(renderCatalogDiscoveryShell(renderStaticSeoShell(shell, "/products"), toys, "toys"))
      .toContain('href="/products/p/OMR-RAW-001"');
    expect(renderCatalogDiscoveryShell(renderStaticSeoShell(shell, "/popup"), popup, "popup"))
      .toContain('href="/popup/p/POP-BAL-US-100"');
  });

  it("renders visible product H1, image, description, code and same-catalog related links", () => {
    const product = { id: "OMR-RAW-001", name: "محلول فقاعات صابون", category: "ألعاب خارجية وفقاعات",
      description: "محلول فقاعات للأطفال لاستفسارات السعر والتوفر.", image: "/products/processed/generated/product-omr-raw-001-main.webp" };
    const related = [{ id: "OMR-RAW-030", name: "مسدس فقاعات صابون للأطفال" }];
    const html = renderProductSeoShell(shell, product, "toys", related);
    expect(html).toContain('<div id="root"><main');
    expect(html).toContain("<h1>محلول فقاعات صابون</h1>");
    expect(html).toContain('alt="محلول فقاعات صابون"');
    expect(html).toContain('href="/products/p/OMR-RAW-030"');
    expect(html).toContain("كود الصنف: OMR-RAW-001");
    expect(html).not.toContain("<noscript>");
  });


  it("uses factual, distinct, 70–160 character metadata for the five audited products", () => {
    const ids = ["OMR-RAM-2026-013", "OMR-RAM-2026-017", "OMR-RAM-0042", "OMR-RAM-0043", "OMR-RAM-0066"];
    expect(Object.keys(PRODUCT_META_DESCRIPTION_OVERRIDES).sort()).toEqual([...ids].sort());
    const uniqueDescriptions = new Set();
    for (const id of ids) {
      const product = PUBLIC_PRODUCTS_SNAPSHOT.find(item => item.id === id);
      expect(product, id).toBeDefined();
      const description = PRODUCT_META_DESCRIPTION_OVERRIDES[id];
      expect(description.length, id).toBeGreaterThanOrEqual(70);
      expect(description.length, id).toBeLessThanOrEqual(160);
      expect(description, id).not.toMatch(/سعر\\s+الجملة|مخزون\\s*:/u);
      uniqueDescriptions.add(description);
      const html = renderProductSeoShell(shell, product, "toys");
      const escaped = htmlEscaped(description);
      expect(html, id).toContain('name="description" content="' + escaped + '"');
      expect(html, id).toContain('property="og:description" content="' + escaped + '"');
      expect(html, id).toContain('name="twitter:description" content="' + escaped + '"');
      expect(html, id).toContain("<h1>" + htmlEscaped(product.name) + "</h1>");
      expect(html, id).toContain('<p>' + escaped + '</p>');
      expect(html, id).toContain('href="https://omrantoys.store/products/p/' + id + '"');
      expect(html, id).toContain('id="omran-product-jsonld"');
    }
    expect(uniqueDescriptions.size).toBe(ids.length);
  });

  it("keeps the first-response home, product listing and product detail HTML crawlable", () => {
    const home = renderCatalogDiscoveryShell(
      shell,
      selectHomeDiscoveryProducts(PUBLIC_PRODUCTS_SNAPSHOT, POPUP_PRODUCTS_SNAPSHOT),
      "home"
    );
    const listing = renderCatalogDiscoveryShell(
      renderStaticSeoShell(shell, "/products"), PUBLIC_PRODUCTS_SNAPSHOT, "toys"
    );
    for (const html of [home, listing]) {
      expect(html).toContain('<div id="root"><main');
      expect((html.match(/<h1>/g) ?? [])).toHaveLength(1);
      expect(html).toContain('href="/products"');
      expect(html).toContain('href="/products/p/OMR-');
    }
    const sample = PUBLIC_PRODUCTS_SNAPSHOT.find(item => item.id === "OMR-RAM-2026-013");
    expect(sample).toBeDefined();
    const product = renderProductSeoShell(shell, sample, "toys");
    expect(product).toContain('<div id="root"><main');
    expect((product.match(/<h1>/g) ?? [])).toHaveLength(1);
    expect(product).toContain('href="/products"');
    expect(product).toContain('id="omran-product-jsonld"');
  });

  it("emits canonical, real image and safe informational schema in initial HTML for a published product", () => {
    const html = renderProductSeoShell(shell, { id: "OMR-RAW-001", name: "محلول فقاعات صابون", description: "", category: "ألعاب خارجية", processedImage: "/products/processed/generated/product-omr-raw-001-main.webp" }, "toys");
    expect(html).toContain('href="https://omrantoys.store/products/p/OMR-RAW-001"');
    expect(html).toContain('<title>محلول فقاعات صابون | عمران تويز</title>');
    expect(html).toContain('"@type":"WebPage"');
    expect(html).toContain('"@type":"Product"');
    expect(html).not.toMatch(/"@type":"Offer"|"offers":|"price":|"priceCurrency"|"availability":|InStock|OutOfStock|PreOrder/);
    expect(html).toContain("تواصل عبر واتساب لتأكيد السعر النهائي والكمية المتاحة وإتمام الطلب.");
    expect(html).toContain('https://omrantoys.store/products/processed/generated/product-omr-raw-001-main.webp');
  });
  it("keeps wholesale prices out of static SEO, social previews, JSON-LD and no-script fallback", () => {
    const html = renderProductSeoShell(shell, {
      id: "OMR-SPK-MIC-001",
      name: "سماعة محمولة مع مايك لاسلكي",
      category: "رفايع لعب أطفال",
      description: "سماعة ممتازة للهدايا. سعر الجملة للتجار 150 جنيه.",
      price: 170,
      image: "/products/processed/product-speaker-wireless-mic-main.webp",
    }, "toys");
    expect(html).toContain("سماعة ممتازة للهدايا");
    expect(html).not.toContain("سعر الجملة");
    expect(html).not.toContain("150 جنيه");
    expect(html).not.toContain('"price":170');
  });

  it("gives every public route its own first-response canonical/title/description", () => {
    for (const [route, metadata] of Object.entries(PUBLIC_PAGE_SEO)) {
      const html = renderStaticSeoShell(shell, route);
      const canonical = html.match(/<link rel="canonical"[^>]*>/gi) ?? [];
      expect(canonical, route).toHaveLength(1);
      expect(canonical[0], route).toContain('href="https://omrantoys.store' + route + '"');
      expect(html, route).toContain("<title>" + htmlEscaped(metadata.title) + "</title>");
      expect(html, route).toContain('property="og:url" content="https://omrantoys.store' + route + '"');
      expect(html, route).not.toContain('name="robots" content="noindex');
    }
  });

  it("shows an existing H1 and real internal links in the first HTML response for public content pages", () => {
    const pages = ["/rewards", "/vip", "/vip/terms", "/vip/privacy", "/popup/videos"];
    for (const route of pages) {
      const html = renderStaticSeoShell(shell, route);
      const body = html.match(/<div id="root">([\s\S]*?)<\/div>/)?.[1] ?? "";
      expect(body, route).toContain('<main dir="rtl"');
      expect(body.match(/<h1>/g), route).toHaveLength(1);
      expect(body, route).toContain('aria-label="روابط داخلية"');
      expect(body, route).toMatch(/<a href="\/(?:[^"]*)">/);
      expect(html, route).not.toContain("<noscript>");
    }
  });

  it("keeps truthful, sufficiently descriptive initial titles and descriptions for the affected routes", () => {
    const pages = ["/rewards", "/vip", "/vip/terms", "/vip/privacy", "/popup/videos", "/popup"];
    for (const route of pages) {
      const seo = PUBLIC_PAGE_SEO[route];
      expect(seo.title.length, route).toBeGreaterThanOrEqual(30);
      expect(seo.description.length, route).toBeGreaterThanOrEqual(70);
      expect(metaContentInHtml(renderStaticSeoShell(shell, route), "name", "description"), route).toBe(htmlEscaped(seo.description));
    }
  });

  it("never presents private pages as indexable home pages", () => {
    for (const route of ["/admin", "/admin/products", "/account", "/account/login", "/vip/qr-test", "/vip/staff-register"]) {
      const html = renderStaticSeoShell(shell, route);
      expect(html, route).toContain('name="robots" content="noindex, nofollow"');
      expect(html, route).toContain('href="https://omrantoys.store' + route + '"');
    }
  });

  it("marks real 404 shell noindex and gives it no canonical", () => {
    const html = renderStaticSeoShell(shell, "/404");
    expect(html).toContain('name="robots" content="noindex, nofollow"');
    expect(html).not.toMatch(/<link\s+rel="canonical"/);
  });

  it("does not allow an unreviewed public route to inherit the home canonical", () => {
    expect(() => renderStaticSeoShell(shell, "/not-yet-approved")).toThrow(/No SEO policy/);
  });
});
