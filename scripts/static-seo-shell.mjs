/**
 * SEO head rendered at build time for each real Cloudflare Pages route.
 * The React SPA still manages runtime metadata, but crawlers must not see every
 * route as the home page before JavaScript runs.
 */
import { resolveProductMetaDescription } from "../shared/productMetaDescriptions.js";
import { getProductContent, buildProductMetaDescription } from "../shared/productContent.js";
import { getSitePage, SITE_PAGES } from "../shared/sitePages.js";
import { CATEGORY_CHECKLISTS, CATEGORY_PAGES, categoryPath, categorySlugForLabel } from "../shared/categoryContent.js";
import { GUIDES, GUIDES_INDEX, getGuide, guidePath } from "../shared/guidesContent.js";


// نفس عروض `srcset` في client/src/components/ProductImage.tsx: كل عرض مُعلَن
// لازم تكون نسخته موجودة في dist، وإلا المتصفح يطلب ملفًا غير موجود (404)
// ويرجع للأصل الكامل. الصور المصدرية WebP أو JPEG ونسخها WebP.
const SRCSET_WIDTHS = [320, 480, 640, 960];
const SRCSET_VARIANT_RE = /-(?:320|480|640|960)\.webp$/i;

function responsiveImageSrcSet(image) {
  if (typeof image !== "string" || !image.startsWith("/products/processed/")) return "";
  if (!/\.(?:webp|jpe?g)$/i.test(image) || SRCSET_VARIANT_RE.test(image)) return "";
  const base = image.replace(/\.(?:webp|jpe?g)$/i, "");
  return SRCSET_WIDTHS.map(width => base + "-" + width + ".webp " + width + "w").join(", ");
}

function responsiveImageAttrs(image, sizes) {
  const srcSet = responsiveImageSrcSet(image);
  return srcSet ? ' srcset="' + htmlEscape(srcSet) + '" sizes="' + htmlEscape(sizes) + '"' : "";
}

/**
 * رابط preload لصورة الهيرو (LCP) في الـshell الأولي.
 * المتصفح يبدأ تحميل الصورة بالعرض الصحيح قبل تنفيذ JavaScript، فلا تنتظر
 * صورة الـLCP تركيب React. imagesrcset يمنع تحميل الأصل الثقيل (نفس عروض
 * ProductImage.tsx بالحرف).
 */
function preloadImageLink(image, sizes) {
  if (typeof image !== "string" || !image.startsWith("/products/") || image.includes("..")) return "";
  const srcSet = responsiveImageSrcSet(image);
  const responsive = srcSet
    ? ' imagesrcset="' + htmlEscape(srcSet) + '" imagesizes="' + htmlEscape(sizes) + '"'
    : "";
  return '  <link rel="preload" as="image" href="' + htmlEscape(image) + '"' + responsive + ' fetchpriority="high" />\n';
}

export const PUBLIC_PAGE_SEO = Object.freeze({
  "/products": {
    title: "لعب أطفال في طنطا | كتالوج عمران تويز - شركة عمران التجارية",
    description: "تصفح كتالوج ألعاب الأطفال لدى شركة عمران التجارية في طنطا، وشاهد صور المنتجات وتفاصيلها. اختر حسب الفئة والعمر واستفسر عن أسعار الجملة والقطاعي عبر واتساب.",
  },
  "/popup": {
    title: "POP UP – Gifts & Balloons | شركة عمران التجارية",
    description: "تعرّف على هدايا وبالونات ومستلزمات الحفلات لدى POP UP – Gifts & Balloons من شركة عمران التجارية، وتصفح المنتجات وفيديوهات تنسيقات المناسبات.",
  },
  "/popup/videos": {
    title: "فيديوهات هدايا وبالونات POP UP | شركة عمران التجارية",
    description: "شاهد فيديوهات POP UP – Gifts & Balloons التي تعرض الهدايا والبالونات وتنسيقات المناسبات، ثم انتقل إلى قسم POP UP لتصفح المنتجات.",
  },
  "/rewards": {
    title: "مزايا وعروض العملاء | شركة عمران التجارية",
    description: "تابع صفحة مزايا وعروض العملاء في عمران تويز من شركة عمران التجارية، واطلع على المعلومات المنشورة عن المزايا والعروض عند تحديث الصفحة.",
  },
  "/vip": {
    title: "برنامج بطاقات Omran VIP | شركة عمران التجارية",
    description: "تعرّف على برنامج بطاقات Omran VIP، وأنواع الكروت والمزايا المعروضة وشروط الاستخدام والتحقق من الصلاحية، وروابط الشروط وإشعار الخصوصية.",
  },
  "/vip/terms": {
    title: "شروط استخدام بطاقات Omran VIP | شركة عمران التجارية",
    description: "راجع شروط تفعيل واستخدام كروت Omran VIP، وضوابط العروض والخصومات، وإجراءات فقد الكارت واستبداله والشكاوى كما هي موضحة في صفحة الشروط.",
  },
  "/vip/privacy": {
    title: "خصوصية بيانات Omran VIP | شركة عمران التجارية",
    description: "اقرأ إشعار خصوصية برنامج Omran VIP للتعرف على البيانات المستخدمة وأغراض المعالجة والمشاركة والحماية، وكيفية التعامل مع طلبات الوصول والتصحيح والمحو.",
  },
  // الصفحات التعريفية والسياسات: العنوان والوصف من نفس المصدر الذي تعرضه الواجهة.
  ...Object.fromEntries(
    Object.entries(SITE_PAGES).map(([route, page]) => [route, { title: page.title, description: page.description }])
  ),
  // صفحات التصنيفات: العنوان والوصف مبنيان على نص التصنيف نفسه.
  ...Object.fromEntries(
    CATEGORY_PAGES.map(page => [categoryPath(page.slug), {
      title: page.name + " | عمران تويز - شركة عمران التجارية",
      description: page.short + " تصفح منتجات " + page.name + " لدى شركة عمران التجارية في طنطا، وشاهد الصور والتفاصيل واستفسر عن السعر عبر واتساب.",
    }])
  ),
  "/guides": { title: GUIDES_INDEX.title, description: GUIDES_INDEX.description },
  ...Object.fromEntries(
    GUIDES.map(guide => [guidePath(guide.slug), {
      title: guide.title + " | عمران تويز",
      description: guide.description,
    }])
  ),
});

/** Initial HTML summaries mirror already-approved public page copy; React replaces #root on hydration. */
const PUBLIC_PAGE_FALLBACKS = Object.freeze({
  "/rewards": {
    h1: "مزايا وعروض مخصوصة لعملاء عمران تويز",
    summary: "تابع الصفحة عشان تعرف أحدث المزايا والعروض الخاصة المتاحة لعملائنا.",
    links: [["/", "الرئيسية"], ["/products", "تصفح المنتجات"]],
  },
  "/vip": {
    h1: "خصومات محسوبة، وشروط واضحة، وتحقق فعلي من الكارت",
    summary: "استفيد من عروض عمران تويز والأماكن المشاركة، مع شروط وحد أقصى واضح لكل خصم.",
    links: [["/vip/terms", "شروط الاستخدام"], ["/vip/privacy", "إشعار الخصوصية"]],
  },
  "/vip/terms": {
    h1: "شروط استخدام كروت Omran VIP",
    summary: "راجع تفاصيل نوع الكارت وصلاحيته والعروض المتاحة وقت الشراء، لأن لكل عرض شروط استخدام مستقلة.",
    links: [["/vip", "العودة لبرنامج Omran VIP"]],
  },
  "/vip/privacy": {
    h1: "خصوصية برنامج Omran VIP",
    summary: "بنستخدم أقل قدر من البيانات اللازمة لتقديم الخدمة وحماية حسابك ومتابعة طلباتك.",
    links: [["/vip", "العودة لبرنامج Omran VIP"]],
  },
  "/popup/videos": {
    h1: "شوف تنسيقات POP UP بالفيديو",
    summary: "فيديوهات حقيقية للهدايا والبالونات وتنسيقات المناسبات من POP UP – Gifts & Balloons.",
    links: [["/popup", "رجوع لصفحة POP UP"]],
  },
});

const ORIGIN = "https://omrantoys.store";


function htmlEscape(value) {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function replaceRequired(html, pattern, replacement, label) {
  if (!pattern.test(html)) throw new Error("Missing SEO head element: " + label);
  return html.replace(pattern, replacement);
}

function replaceMeta(html, attribute, key, value) {
  const pattern = new RegExp('(<meta\\s+' + attribute + '="' + key + '"\\s+content=")[^"]*(")', "i");
  if (!pattern.test(html)) throw new Error("Missing " + attribute + " metadata: " + key);
  return html.replace(pattern, (_match, before, after) => before + htmlEscape(value) + after);
}

function privateRoute(route) {
  return route === "/admin" || route.startsWith("/admin/") ||
    route === "/account" || route.startsWith("/account/") ||
    route === "/vip/qr-test" || route === "/vip/staff-register";
}

/**
 * جسم صفحة تعريفية أو سياسة في الـHTML الأول: نفس نص الواجهة بالحرف، بعناوين
 * h2 ونقاط، وروابط داخلية للتنقل. لا يُعرض أي رقم تشغيلي غير مؤكد.
 */
export function renderSitePageBody(page) {
  const sections = page.sections.map(section => {
    const bullets = Array.isArray(section.bullets) && section.bullets.length
      ? '<ul>' + section.bullets.map(item => '<li>' + htmlEscape(item) + '</li>').join("") + '</ul>'
      : "";
    const paragraphs = Array.isArray(section.paragraphs)
      ? section.paragraphs.map(text => '<p>' + htmlEscape(text) + '</p>').join("")
      : "";
    return '<section><h2>' + htmlEscape(section.heading) + '</h2>' + paragraphs + bullets + '</section>';
  }).join("");
  const links = [
    ["/", "الرئيسية"], ["/products", "لعب الأطفال"], ["/about", "من نحن"], ["/contact", "تواصل معنا"],
    ["/shipping", "الشحن والتوصيل"], ["/returns", "الاستبدال والاسترجاع"], ["/privacy", "الخصوصية"], ["/terms", "الشروط"],
  ].map(([href, label]) => '<a href="' + href + '">' + label + '</a>').join(" · ");
  return '<main dir="rtl" aria-label="' + htmlEscape(page.h1) + '">' +
    '<nav aria-label="مسار التصفح"><a href="/">الرئيسية</a> · <span>' + htmlEscape(page.h1) + '</span></nav>' +
    '<h1>' + htmlEscape(page.h1) + '</h1><p>' + htmlEscape(page.intro) + '</p>' +
    sections +
    '<nav aria-label="روابط داخلية">' + links + '</nav></main>';
}

export function renderGuidesIndexBody() {
  const items = GUIDES.map(guide =>
    '<article><h2><a href="' + guidePath(guide.slug) + '">' + htmlEscape(guide.title) + '</a></h2><p>' +
    htmlEscape(guide.description) + '</p></article>'
  ).join("");
  return '<main dir="rtl" aria-label="أدلة الاختيار">' +
    '<nav aria-label="مسار التصفح"><a href="/">الرئيسية</a> · <span>الأدلة</span></nav>' +
    '<h1>' + htmlEscape(GUIDES_INDEX.h1) + '</h1><p>' + htmlEscape(GUIDES_INDEX.intro) + '</p>' +
    items + '</main>';
}

export function renderGuideBody(guide) {
  const sections = guide.sections.map(section => {
    const paragraphs = (section.paragraphs ?? []).map(text => '<p>' + htmlEscape(text) + '</p>').join("");
    const bullets = section.bullets?.length
      ? '<ul>' + section.bullets.map(item => '<li>' + htmlEscape(item) + '</li>').join("") + '</ul>' : "";
    return '<section><h2>' + htmlEscape(section.heading) + '</h2>' + paragraphs + bullets + '</section>';
  }).join("");
  const related = CATEGORY_PAGES.filter(page => guide.relatedCategories.includes(page.slug))
    .map(page => '<a href="' + categoryPath(page.slug) + '">' + htmlEscape(page.name) + '</a>').join(" · ");
  return '<main dir="rtl" aria-label="' + htmlEscape(guide.title) + '">' +
    '<nav aria-label="مسار التصفح"><a href="/">الرئيسية</a> · <a href="/guides">الأدلة</a></nav>' +
    '<article><h1>' + htmlEscape(guide.title) + '</h1><p>' + htmlEscape(guide.intro) + '</p>' +
    sections +
    '<section aria-label="أقسام مرتبطة"><h2>تصفح الأقسام المرتبطة</h2><nav>' + related +
    ' · <a href="/guides">كل الأدلة</a> · <a href="/products">كل المنتجات</a></nav>' +
    '<p>السعر النهائي والكمية المتاحة وتفاصيل الطلب بيتأكدوا عبر واتساب قبل إتمام الطلب.</p></section>' +
    '</article></main>';
}

export function renderStaticSeoShell(baseHtml, route) {
  const is404 = route === "/404";
  const privatePage = privateRoute(route);
  const metadata = PUBLIC_PAGE_SEO[route] ??
    ((privatePage || is404) ? {
      title: is404 ? "الصفحة غير موجودة | عمران تويز" : "منطقة خاصة | عمران تويز",
      description: is404 ? "هذه الصفحة غير موجودة في متجر عمران تويز." : "صفحة خاصة غير متاحة للفهرسة.",
    } : null);
  if (!metadata) throw new Error("No SEO policy for route " + route);

  let html = replaceRequired(
    baseHtml,
    /<title>[\s\S]*?<\/title>/i,
    "<title>" + htmlEscape(metadata.title) + "</title>",
    "title"
  );
  if (is404) {
    html = replaceRequired(
      html,
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      "",
      "canonical"
    );
  } else {
    html = replaceRequired(
      html,
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      '<link rel="canonical" href="' + ORIGIN + route + '" />',
      "canonical"
    );
  }
  html = replaceMeta(html, "name", "description", metadata.description);
  html = replaceMeta(html, "property", "og:title", metadata.title);
  html = replaceMeta(html, "property", "og:description", metadata.description);
  html = replaceMeta(html, "property", "og:url", is404 ? ORIGIN + "/" : ORIGIN + route);
  html = replaceMeta(html, "name", "twitter:title", metadata.title);
  html = replaceMeta(html, "name", "twitter:description", metadata.description);

  if (privatePage || is404) {
    // A private or missing page may never inherit the home page's indexability.
    html = replaceRequired(
      html,
      /<\/head>/i,
      '  <meta name="robots" content="noindex, nofollow" />\n  </head>',
      "head"
    );
  }
  if (route === "/guides") {
    return replaceRequired(html, /<div id="root"><\/div>/i,
      '<div id="root">' + renderGuidesIndexBody() + '</div>', "guides index root");
  }
  const guide = route.startsWith("/guides/") ? getGuide(route.slice("/guides/".length)) : null;
  if (guide) {
    return replaceRequired(html, /<div id="root"><\/div>/i,
      '<div id="root">' + renderGuideBody(guide) + '</div>', "guide root");
  }
  const sitePage = getSitePage(route);
  if (sitePage) {
    html = replaceRequired(html, /<div id="root"><\/div>/i,
      '<div id="root">' + renderSitePageBody(sitePage) + '</div>', "site page root");
    return html;
  }
  const fallback = PUBLIC_PAGE_FALLBACKS[route];
  if (fallback) {
    const links = fallback.links.map(([href, label]) =>
      '<a href="' + htmlEscape(href) + '">' + htmlEscape(label) + '</a>'
    ).join(" · ");
    const body = '<main dir="rtl" aria-label="محتوى الصفحة">' +
      '<h1>' + htmlEscape(fallback.h1) + '</h1>' +
      '<p>' + htmlEscape(fallback.summary) + '</p>' +
      '<nav aria-label="روابط داخلية">' + links + '</nav></main>';
    html = replaceRequired(html, /<div id="root"><\/div>/i,
      '<div id="root">' + body + '</div>', "public page root");
  }
  return html;
}

/**
 * Lightweight, truthful HTML for search engines and visitors without JS.
 * React replaces #root during boot, so this never duplicates the live UI.
 * Only products passing the existing publication gate are passed by the build.
 */
/**
 * Preserve current featured products while giving crawlers direct links to
 * varied evergreen toy categories. This changes only initial-response
 * discovery links, not approved catalog data or the hydrated React UI.
 */
export function selectHomeDiscoveryProducts(toys, popup) {
  const featured = [...toys].sort((a, b) => (b.rowIndex ?? 0) - (a.rowIndex ?? 0)).slice(0, 8);
  const seenCategories = new Set();
  const evergreen = toys.filter(product => {
    const category = String(product.category || "").trim();
    if (!category || category === "فوانيس رمضان" || category === "ramadan-lanterns" || seenCategories.has(category)) return false;
    seenCategories.add(category);
    return true;
  }).slice(0, 8);
  const seenProducts = new Set();
  return [...featured, ...evergreen, ...popup.slice(0, 3)].filter(product => {
    if (seenProducts.has(product.id)) return false;
    seenProducts.add(product.id);
    return true;
  });
}

export function renderCatalogDiscoveryShell(baseHtml, approvedProducts, mode, slugOf = product => product.id, options = {}) {
  if (!["home", "toys", "popup"].includes(mode)) throw new Error("Invalid catalog preview mode");
  if (!Array.isArray(approvedProducts)) throw new Error("Missing approved catalog for SEO preview");
  const title = mode === "home" ? "لعب أطفال وهدايا في طنطا | عمران تويز" :
    mode === "popup" ? "POP UP — بالونات وهدايا ومستلزمات حفلات" : "لعب أطفال في طنطا من شركة عمران التجارية";
  const introduction = mode === "home"
    ? "تصفح كتالوج لعب الأطفال والهدايا في طنطا من شركة عمران التجارية، واستفسر عن أسعار الجملة والقطاعي والكميات عبر واتساب."
    : mode === "popup"
      ? "تصفح بالونات ومنتجات POP UP المنشورة، وشاهد صور المنتجات ثم استفسر عن السعر والتوفر عبر واتساب."
      : "تصفح لعب الأطفال في طنطا من كتالوج شركة عمران التجارية، وشاهد تفاصيل المنتجات واستفسر عن الجملة والقطاعي عبر واتساب.";
  const links = approvedProducts.map((product, index) => {
    if (!product?.id || !/^[A-Za-z0-9_-]+$/.test(product.id) || !product.name?.trim()) return "";
    const catalog = /^(POP-)/i.test(product.id) ? "popup" : "toys";
    // مقطع مقروء من الاسم؛ المعرّف الداخلي لا يظهر في أي رابط عام.
    const href = (catalog === "popup" ? "/popup/p/" : "/products/p/") + encodeURIComponent(slugOf(product));
    // لا صور في جسم الـshell: React بيستبدل هذا المحتوى بعد التحميل، فكل صورة
    // هنا كانت طلبًا مكررًا يزاحم صورة الهيرو على نفس النطاق الترددي.
    return '<li><a href="' + htmlEscape(href) + '">' + htmlEscape(product.name) + '</a></li>';
  }).join("");
  const body = '<main dir="rtl" aria-label="الكتالوج المعتمد">' +
    '<h1>' + htmlEscape(title) + '</h1><p>' + htmlEscape(introduction) + '</p>' +
    '<nav aria-label="تصفح كتالوج عمران"><a href="/">الرئيسية</a> · <a href="/products">ألعاب الأطفال</a> · <a href="/guides">أدلة الاختيار</a> · <a href="/popup">بالونات وهدايا POP UP</a></nav>' +
    '<section aria-label="المنتجات المنشورة"><h2>منتجات يمكن تصفحها</h2><ul>' + links + '</ul></section>' +
    '</main>';
  let html = replaceRequired(baseHtml, /<div id="root"><\/div>/i,
    '<div id="root">' + body + '</div>', "catalog root");
  const preload = preloadImageLink(options.preloadImage, options.preloadSizes || "(max-width: 767px) 76vw, 40vw");
  if (preload) html = replaceRequired(html, /<\/head>/i, preload + '  </head>', "hero preload");
  return html;
}

/**
 * صفحة تحويل دائمة من رابط منتج قديم بالمعرّف الداخلي إلى الرابط المقروء.
 * تعمل كشبكة أمان إذا لم يلتقط التحويل 301 على الحافة، فلا ينكسر أي رابط قديم.
 */
export function renderProductRedirectShell(targetPath, productName) {
  if (typeof targetPath !== "string" || !targetPath.startsWith("/") || !targetPath.includes("/p/")) {
    throw new Error("Invalid product redirect target");
  }
  const target = ORIGIN + targetPath;
  const label = String(productName || "").trim() || "المنتج";
  return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8" />' +
    '<title>' + htmlEscape(label) + ' | عمران تويز</title>' +
    '<link rel="canonical" href="' + htmlEscape(target) + '" />' +
    '<meta name="robots" content="noindex, follow" />' +
    '<meta http-equiv="refresh" content="0; url=' + htmlEscape(target) + '" />' +
    '<script>location.replace(' + JSON.stringify(target) + ');</script>' +
    '</head><body><p><a href="' + htmlEscape(target) + '">' + htmlEscape(label) + '</a></p></body></html>';
}

/**
 * Static product detail head. WhatsApp-assisted ordering: Product carries
 * real catalog data only — no Offer, price or availability claim.
 */
export function renderProductSeoShell(baseHtml, product, catalog, relatedProducts = [], slugOf = item => item.id) {
  if (!product?.id || !/^[A-Za-z0-9_-]+$/.test(product.id) || !product.name?.trim()) throw new Error("Invalid approved product");
  if (!["toys", "popup"].includes(catalog)) throw new Error("Invalid catalog");
  const section = catalog === "popup" ? "/popup" : "/products";
  const url = ORIGIN + section + "/p/" + encodeURIComponent(slugOf(product));
  const name = product.name.trim();
  const title = [name, catalog === "popup" ? "POP UP" : "عمران تويز"].join(" | ").slice(0, 90);
  // Defence in depth: never put a supplier/wholesale price in SEO,
  // Open Graph, Twitter previews, JSON-LD or the no-JS product fallback.
  const rawDescription = product.description?.trim() || "";
  const publicDescription = rawDescription
    .replace(/(?:^|[.!؟]\s*)سعر\s+(?:الجملة|الشراء|البيع|القطاعي|التجزئة|للتجار)[^.!؟\n]*(?:[.!؟]|$)/giu, ". ")
    .replace(/\s+/g, " ").replace(/^\.\s*/, "").trim();
  const defaultDescription = (publicDescription || [name, product.category, "للسعر والتوفر تواصل معنا عبر واتساب"].filter(Boolean).join(" — "))
    .replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").slice(0, 160);
  const description = resolveProductMetaDescription(product.id, buildProductMetaDescription(product.id, defaultDescription));
  const candidate = product.processedImage || product.image;
  const imagePath = typeof candidate === "string" && candidate.startsWith("/products/") && !candidate.includes("..") ? candidate : "";
  const image = imagePath ? ORIGIN + imagePath : ORIGIN + "/brand/og-share-1200x630.jpg";
  let html = renderStaticSeoShell(baseHtml, section);
  html = replaceRequired(html, /<title>[\s\S]*?<\/title>/i, "<title>" + htmlEscape(title) + "</title>", "product title");
  html = replaceRequired(html, /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i, '<link rel="canonical" href="' + htmlEscape(url) + '" />', "product canonical");
  html = replaceMeta(html, "name", "description", description);
  html = replaceMeta(html, "property", "og:title", title);
  html = replaceMeta(html, "property", "og:description", description);
  html = replaceMeta(html, "property", "og:url", url);
  html = replaceMeta(html, "property", "og:image", image);
  html = replaceMeta(html, "name", "twitter:title", title);
  html = replaceMeta(html, "name", "twitter:description", description);
  html = replaceMeta(html, "name", "twitter:image", image);
  // لا Offer ولا Availability: فريق المبيعات يؤكد السعر النهائي والكمية
  // المتاحة وتفاصيل الطلب عبر واتساب قبل إتمام الطلب.
  const productNode = {
    "@type": "Product", "@id": url + "#product", name, url, description,
    sku: String(product.sku || product.id)
  };
  if (image) productNode.image = [image];
  const categoryLabelForSchema = String(product.category || "").trim();
  if (categoryLabelForSchema) productNode.category = categoryLabelForSchema;
  if (product.brand) productNode.brand = { "@type": "Brand", name: String(product.brand) };
  const structured = {
    "@context": "https://schema.org", "@graph": [
      { "@type": "WebPage", "@id": url + "#webpage", url, name, description,
        inLanguage: "ar-EG", primaryImageOfPage: { "@type": "ImageObject", contentUrl: image },
        mainEntity: { "@id": url + "#product" } },
      productNode,
      { "@type": "BreadcrumbList", "@id": url + "#breadcrumbs", itemListElement: [
        { "@type": "ListItem", position: 1, name: "الرئيسية", item: ORIGIN + "/" },
        { "@type": "ListItem", position: 2, name: catalog === "popup" ? "POP UP" : "لعب الأطفال", item: ORIGIN + section },
        { "@type": "ListItem", position: 3, name, item: url }
      ] }
    ]
  };
  html = replaceRequired(html, /<\/head>/i, '  <script id="omran-product-jsonld" type="application/ld+json">' + JSON.stringify(structured).replace(/</g, "\\u003c") + '</script>\n  </head>', "product head");
  // Static product content in #root, not hidden inside <noscript>.
  // Every product therefore has an H1, actual photo, readable description and
  // crawlable internal links even before Google renders the JavaScript app.
  const categoryLabel = String(product.category || "").trim();
  const content = getProductContent(product.id);
  const categoryPage = content && catalog === "toys" ? categoryPageForLabel(categoryLabel) : null;
  const contentSections = content ? [
    '<section aria-label="عن المنتج"><h2>عن المنتج</h2><p>' + htmlEscape(content.about) + '</p></section>',
    '<section aria-label="لمين مناسب"><h2>لمين مناسب</h2><p>' + htmlEscape(content.suits) + '</p></section>',
    '<section aria-label="إمتى وإزاي تستخدمه"><h2>إمتى وإزاي تستخدمه</h2><p>' + htmlEscape(content.use) + '</p></section>',
    '<section aria-label="إيه اللي جواه"><h2>إيه اللي جواه</h2><p>' + htmlEscape(content.inside) + '</p></section>',
    '<section aria-label="قبل ما تطلب"><h2>قبل ما تطلب</h2><p>' + htmlEscape(content.tip) + '</p></section>',
    '<section aria-label="بيانات المنتج"><h2>بيانات المنتج</h2><dl>' +
      content.facts.map(([label, value]) => '<dt>' + htmlEscape(label) + '</dt><dd dir="auto">' + htmlEscape(value) + '</dd>').join("") +
      '</dl><p>أي تفاصيل مش مذكورة فوق (زي المقاس الكامل أو الخامة أو مصدر الطاقة) مش متأكدة عندنا، وبتتأكد مع فريق المتجر على واتساب قبل الشراء.</p></section>'
  ].join("") : '<p>' + htmlEscape(description) + '</p>';
  const details = [
    '<main dir="rtl" aria-label="تفاصيل المنتج">',
    '<nav aria-label="مسار تصفح المنتج"><a href="/">الرئيسية</a> · <a href="' +
      section + '">' + (catalog === "popup" ? "POP UP" : "ألعاب الأطفال") + '</a>' +
      (categoryPage ? ' · <a href="' + htmlEscape(categoryPath(categoryPage.slug)) + '">' + htmlEscape(categoryPage.name) + '</a>' : '') +
      '</nav>',
    '<article><h1>' + htmlEscape(name) + '</h1>',
    categoryLabel ? '<p>القسم: ' + (categoryPage
      ? '<a href="' + htmlEscape(categoryPath(categoryPage.slug)) + '">' + htmlEscape(categoryPage.name) + '</a>'
      : htmlEscape(categoryLabel)) + '</p>' : '',
    '<img src="' + htmlEscape(image) + '"' + (imagePath ? responsiveImageAttrs(imagePath, "(max-width: 639px) 92vw, 480px") : "") +
      ' alt="' + htmlEscape(name) + '" width="480" height="480" loading="eager" fetchpriority="high" decoding="async" />',
    contentSections,
    '<p>تواصل عبر واتساب لتأكيد السعر النهائي والكمية المتاحة وإتمام الطلب.</p></article>',
    '<section aria-label="منتجات مشابهة"><h2>منتجات أخرى من نفس القسم</h2><ul>',
    ...relatedProducts.filter(other => other?.id && other.id !== product.id && other.name?.trim())
      .slice(0, 4)
      .map(other => '<li><a href="' + section + '/p/' +
        encodeURIComponent(slugOf(other)) + '">' + htmlEscape(other.name) + '</a></li>'),
    '</ul></section></main>'
  ].join("");
  return replaceRequired(html, /<div id="root"><\/div>/i,
    '<div id="root">' + details + '</div>', "product root");
}

/** صفحة التصنيف المقابلة لاسم تصنيف المنتج في الكتالوج (أو null). */
function categoryPageForLabel(label) {
  const slug = categorySlugForLabel(label);
  return slug ? CATEGORY_PAGES.find(page => page.slug === slug) ?? null : null;
}

/**
 * جسم صفحة التصنيف: نص القسم الحقيقي + قائمة المنتجات المنشورة فيه، مع رابط
 * لكل منتج. تُستخدم لبناء HTML أول قابل للفهرسة قبل تشغيل JavaScript.
 */
export function renderCategorySeoShell(baseHtml, categoryPage, products, slugOf = product => product.id) {
  if (!categoryPage?.slug || !categoryPage.name) throw new Error("Invalid category page");
  const route = categoryPath(categoryPage.slug);
  const categoryProducts = products
    .filter(product => product?.id && product.name?.trim() && categoryPageForLabel(product.category)?.slug === categoryPage.slug);
  const list = categoryProducts
    .map(product => {
      // بدون صور: نفس سبب shell الكتالوج — React بيرسم بطاقات القسم بصورها.
      return '<li><a href="/products/p/' + encodeURIComponent(slugOf(product)) + '">' + htmlEscape(product.name) + '</a></li>';
    }).join("");
  let html = renderStaticSeoShell(baseHtml, route);
  // ItemList mirrors exactly the visible published-product list below:
  // name + canonical URL only, no Offer/price/availability claims.
  if (categoryProducts.length) {
    const itemList = {
      "@context": "https://schema.org", "@type": "ItemList",
      "@id": ORIGIN + route + "#itemlist", name: categoryPage.name,
      url: ORIGIN + route, numberOfItems: categoryProducts.length,
      itemListElement: categoryProducts.map((product, index) => ({
        "@type": "ListItem", position: index + 1, name: product.name,
        url: ORIGIN + "/products/p/" + encodeURIComponent(slugOf(product)),
      })),
    };
    html = replaceRequired(html, /<\/head>/i,
      '  <script id="omran-category-jsonld" type="application/ld+json">' +
      JSON.stringify(itemList).replace(/</g, "\\u003c") + '</script>\n  </head>', "category head");
  }
  const body = '<main dir="rtl" aria-label="' + htmlEscape(categoryPage.name) + '">' +
    '<nav aria-label="مسار التصفح"><a href="/">الرئيسية</a> · <a href="/products">لعب الأطفال</a> · <span>' +
      htmlEscape(categoryPage.name) + '</span></nav>' +
    '<h1>' + htmlEscape(categoryPage.name) + '</h1>' +
    '<p>' + htmlEscape(categoryPage.intro) + '</p>' +
    '<section aria-label="قبل ما تطلب"><h2>قبل ما تطلب من القسم ده</h2><p>' + htmlEscape(categoryPage.guide) + '</p><ul>' +
      (CATEGORY_CHECKLISTS[categoryPage.slug] ?? []).map(item => '<li>' + htmlEscape(item) + '</li>').join("") +
      '</ul><nav aria-label="أدلة مرتبطة">' +
      GUIDES.filter(guide => guide.relatedCategories.includes(categoryPage.slug))
        .map(guide => '<a href="' + guidePath(guide.slug) + '">' + htmlEscape(guide.title) + '</a>').join(" · ") +
      '</nav></section>' +
    '<section aria-label="منتجات القسم"><h2>منتجات القسم المنشورة</h2><ul>' + list + '</ul></section>' +
    '<section aria-label="إزاي تطلب"><h2>إزاي تطلب</h2><p>' +
      'السعر النهائي والكمية المتاحة وتفاصيل الطلب بيتأكدوا عبر واتساب قبل إتمام الطلب، وطلبات الجملة بتتنسق حسب عدد الكراتين أو الدستات الموضح في صفحة كل منتج. ' +
      'ابعت اسم المنتج أو صورته على واتساب 01555570269، وفريق المتجر بيأكدلك السعر النهائي والكمية وتفاصيل الطلب وطريقة الاستلام أو التوصيل.' +
    '</p></section>' +
    '<nav aria-label="تصنيفات أخرى">' + CATEGORY_PAGES.filter(page => page.slug !== categoryPage.slug)
      .map(page => '<a href="' + categoryPath(page.slug) + '">' + htmlEscape(page.name) + '</a>').join(" · ") + '</nav>' +
    '</main>';
  html = replaceRequired(html, /<div id="root"><\/div>/i, '<div id="root">' + body + '</div>', "category root");
  return html;
}
