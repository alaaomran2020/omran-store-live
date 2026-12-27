/**
 * Check final Pages output: all hashed JS/CSS referenced by each static
 * SEO shell must be present, and sitemap only includes publicly routable URLs.
 *
 * No network, API, browser or new dependency required.
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] || "dist/public");
const origin = "https://omrantoys.store";
function fail(message) { throw new Error("[static-assets] " + message); }
function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const filename = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(filename) : [filename];
  });
}
function checkFile(filename) {
  if (!fs.existsSync(filename) || !fs.statSync(filename).isFile() || fs.statSync(filename).size === 0) fail("Missing or empty file: " + filename);
}
checkFile(path.join(root, "index.html"));
checkFile(path.join(root, "_headers"));
checkFile(path.join(root, "sitemap.xml"));
checkFile(path.join(root, "404.html"));
// Cloudflare Pages must serve an actual 404 shell for unknown URLs; that shell
// may never masquerade as a canonical, indexable storefront or product page.
const notFoundHtml = fs.readFileSync(path.join(root, "404.html"), "utf8");
if (!/<meta\s+name=["']robots["']\s+content=["'][^"']*noindex/i.test(notFoundHtml)) {
  fail("404 shell is missing a noindex robots directive");
}
if (/<link\s+rel=["']canonical["']/i.test(notFoundHtml)) {
  fail("404 shell must not advertise a canonical URL");
}
for (const name of ["cars", "dolls", "role-play", "misc-toys", "balls", "ramadan"]) {
  const dir = path.join(root, "categories", "category-" + name + "-approved");
  checkFile(dir + "-192.webp");
  checkFile(dir + "-320.webp");
  if (fs.statSync(dir + "-192.webp").size >= fs.statSync(dir + "-320.webp").size) {
    fail("Category thumbnail did not reduce bytes: " + name);
  }
}

const pages = walk(root).filter(p => p.endsWith(".html"));
const generatedAssets = new Set();
for (const page of pages) {
  const html = fs.readFileSync(page, "utf8");
  for (const tag of html.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
    const match = tag[0].match(/(?:href|src)=["']([^"']+)["']/i);
    if (!match) continue;
    const assetPath = match[1].split(/[?#]/)[0];
    if (!assetPath.startsWith("/assets/")) continue;
    const decoded = decodeURIComponent(assetPath);
    const dest = path.resolve(root, "." + decoded);
    if (!dest.startsWith(root + path.sep)) fail("Unsafe build asset path: " + decoded);
    checkFile(dest);
    generatedAssets.add(dest);
  }
}
if (!generatedAssets.size) fail("No built JS or CSS assets were referenced by HTML shells");
// كل رابط srcset معلن في أي shell لازم تكون نسخته موجودة في dist؛ وإلا المتصفح
// يطلب ملفًا غير موجود (404) ويرجع للأصل الكامل، وده اللي بيثقّل صفحة الكتالوج.
const srcSetUrls = new Set();
for (const page of pages) {
  const html = fs.readFileSync(page, "utf8");
  for (const match of html.matchAll(/\ssrcset=["']([^"']+)["']/gi)) {
    for (const candidate of match[1].split(",")) {
      const url = candidate.trim().split(/\s+/)[0];
      if (url) srcSetUrls.add(url);
    }
  }
}
if (!srcSetUrls.size) fail("No responsive srcset URLs found in HTML shells");
for (const raw of srcSetUrls) {
  if (!raw.startsWith("/")) fail("Relative or foreign srcset URL: " + raw);
  let decoded;
  try { decoded = decodeURIComponent(raw); } catch { fail("Undecodable srcset URL: " + raw); }
  const dest = path.resolve(root, "." + decoded);
  if (!dest.startsWith(root + path.sep)) fail("Unsafe srcset path: " + decoded);
  checkFile(dest);
}

const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
if (!sitemap.includes("<urlset") || sitemap.includes("<!DOCTYPE")) fail("Invalid sitemap XML document");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1].replace(/&amp;/g, "&"));
if (!urls.length || new Set(urls).size !== urls.length) fail("Empty or duplicated sitemap entries");
// مسار المنتج صار مقطعًا مقروءًا من الاسم بدل المعرّف الداخلي. المقطع المقبول:
// حروف عربية/لاتينية وأرقام وشرطة فقط بعد فك الترميز، وبلا نقاط أو شرطة مائلة
// أو أي رمز يقدر يخرج عن مجلد الملفات الثابتة.
const PRODUCT_PATH = /^\/(?:products|popup)\/p\/([^/]+)$/;
const SAFE_SEGMENT = /^[\p{L}\p{N}_-]{1,80}$/u;

for (const raw of urls) {
  let url;
  try { url = new URL(raw); } catch { fail("Invalid sitemap URL: " + raw); }
  if (url.origin !== origin) fail("Foreign sitemap host: " + raw);
  if (/^\/(admin|account|404)(\/|$)/.test(url.pathname)) fail("Private sitemap URL: " + raw);
  if (url.search) fail("Query-string URL in sitemap: " + raw);

  const productMatch = url.pathname.match(PRODUCT_PATH);
  let decodedPathname = url.pathname;
  if (/^\/(products|popup)\/p\//.test(url.pathname)) {
    if (!productMatch) fail("Unsafe product path: " + raw);
    let segment;
    try { segment = decodeURIComponent(productMatch[1]); } catch { fail("Undecodable product path: " + raw); }
    if (!SAFE_SEGMENT.test(segment)) fail("Unsafe product path: " + raw);
    decodedPathname = url.pathname.slice(0, productMatch[0].length - productMatch[1].length) + segment;
  }

  const staticPath = decodedPathname === "/" ? "index.html" : decodedPathname.slice(1) + ".html";
  const resolved = path.resolve(root, staticPath);
  if (!resolved.startsWith(root + path.sep)) fail("Unsafe sitemap path: " + raw);
  checkFile(resolved);
  const html = fs.readFileSync(resolved, "utf8");
  const canonicals = [...html.matchAll(/<link\s+rel="canonical"\s+href="([^"]+)"/gi)];
  if (canonicals.length !== 1 || canonicals[0][1] !== raw) fail("Noncanonical sitemap entry " + raw);
  if (productMatch) {
    if (!html.includes("id=\"omran-product-jsonld\"")) fail("Product detail lacks first-response WebPage markup: " + raw);
    if (!html.includes(url.pathname.slice(url.pathname.lastIndexOf("/") + 1))) fail("Product details are missing in initial HTML: " + raw);
    // WhatsApp-assisted ordering: Product real data only. Any Offer, price,
    // currency, availability or invented rating claim is rejected outright —
    // sales confirms final price/quantity/order details on WhatsApp.
    if (/"@type"\s*:\s*"Offer"|"offers"\s*:|"price"\s*:|"priceCurrency"|"priceSpecification"|"availability"\s*:|schema\.org\/(?:InStock|OutOfStock|PreOrder)|"aggregateRating"|"review"\s*:/.test(html)) {
      fail("Offer/price/availability/rating markup in WhatsApp-ordering shell: " + raw);
    }
  }
}
// الكتالوج الخام ملف داخلي: مصدر البناء الوحيد، وممنوع يتنشر في dist/public
// (كان بينسخ لـ dist/public/catalog/products.csv ويبقى متاح للتحميل العام).
const leakedCatalog = ["catalog/products.csv", "catalog/products-full.csv"]
  .map(rel => path.resolve(root, rel))
  .filter(file => fs.existsSync(file));
if (leakedCatalog.length > 0) {
  fail("Raw catalog CSV leaked into the published output: " + leakedCatalog.join(", "));
}
const catalogDir = path.resolve(root, "catalog");
if (fs.existsSync(catalogDir)) {
  const stray = fs.readdirSync(catalogDir).filter(name => name.toLowerCase().endsWith(".csv"));
  if (stray.length > 0) fail("CSV files present in published catalog directory: " + stray.join(", "));
}

console.log(`[static-assets] PASS: ${pages.length} HTML shells, ${generatedAssets.size} hashed assets, ${urls.length} sitemap URLs`);
