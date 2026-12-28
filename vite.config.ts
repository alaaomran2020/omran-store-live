import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import { writeSitemap, generateSitemapData } from "./scripts/sitemap-generate-core.mjs";
import { renderStaticSeoShell, renderProductSeoShell, renderProductRedirectShell, renderCatalogDiscoveryShell, renderCategorySeoShell, selectHomeDiscoveryProducts } from "./scripts/static-seo-shell.mjs";
import { CATEGORY_PAGES, categoryPath } from "./shared/categoryContent.js";
import { GUIDES, guidePath } from "./shared/guidesContent.js";
import { isPopUpProduct } from "./shared/productCatalog";
import { legacyProductRedirects, productPagePath, productSlug } from "./shared/productPaths";
import { OPENING_PROFILE } from "./shared/openingProfile";
import {
  defineConfig,
  loadEnv,
  type Plugin,
  type PluginOption,
  type ViteDevServer,
} from "vite";

// =============================================================================
// Manus Debug Collector - Vite Plugin
// Writes browser logs directly to files, trimmed when exceeding size limit
// =============================================================================

const PROJECT_ROOT = import.meta.dirname;
const LOG_DIR = path.join(PROJECT_ROOT, ".manus-logs");
const MAX_LOG_SIZE_BYTES = 1 * 1024 * 1024; // 1MB per log file
const TRIM_TARGET_BYTES = Math.floor(MAX_LOG_SIZE_BYTES * 0.6); // Trim to 60% to avoid constant re-trimming

type LogSource = "browserConsole" | "networkRequests" | "sessionReplay";

function ensureLogDir() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}

function trimLogFile(logPath: string, maxSize: number) {
  try {
    if (!fs.existsSync(logPath) || fs.statSync(logPath).size <= maxSize) {
      return;
    }

    const lines = fs.readFileSync(logPath, "utf-8").split("\n");
    const keptLines: string[] = [];
    let keptBytes = 0;

    // Keep newest lines (from end) that fit within 60% of maxSize
    const targetSize = TRIM_TARGET_BYTES;
    for (let i = lines.length - 1; i >= 0; i--) {
      const lineBytes = Buffer.byteLength(`${lines[i]}\n`, "utf-8");
      if (keptBytes + lineBytes > targetSize) break;
      keptLines.unshift(lines[i]);
      keptBytes += lineBytes;
    }

    fs.writeFileSync(logPath, keptLines.join("\n"), "utf-8");
  } catch {
    /* ignore trim errors */
  }
}

function writeToLogFile(source: LogSource, entries: unknown[]) {
  if (entries.length === 0) return;

  ensureLogDir();
  const logPath = path.join(LOG_DIR, `${source}.log`);

  // Format entries with timestamps
  const lines = entries.map(entry => {
    const ts = new Date().toISOString();
    return `[${ts}] ${JSON.stringify(entry)}`;
  });

  // Append to log file
  fs.appendFileSync(logPath, `${lines.join("\n")}\n`, "utf-8");

  // Trim if exceeds max size
  trimLogFile(logPath, MAX_LOG_SIZE_BYTES);
}

/**
 * Vite plugin to collect browser logs (DEV ONLY — see `apply: "serve"` below)
 * - POST /__manus__/logs: Browser sends logs, written directly to files
 * - Files: browserConsole.log, networkRequests.log, sessionReplay.log
 * - Auto-trimmed when exceeding 1MB (keeps newest entries)
 */
function vitePluginManusDebugCollector(): Plugin {
  return {
    name: "manus-debug-collector",
    // Dev-only: the log sink writes to the local filesystem, so it must never
    // be registered in a production/container build.
    apply: "serve",

    transformIndexHtml(html) {
      return {
        html,
        tags: [
          {
            tag: "script",
            attrs: {
              src: "/__manus__/debug-collector.js",
              defer: true,
            },
            injectTo: "head",
          },
        ],
      };
    },

    configureServer(server: ViteDevServer) {
      // أدوات التطوير فقط (dev): الملف لم يعد داخل publicDir القابل للنشر،
      // فيُقدَّم يدويًا في بيئة التطوير وحدها ولا يصل أبدًا لناتج البناء.
      server.middlewares.use("/__manus__/debug-collector.js", (_req, res) => {
        const file = path.join(
          PROJECT_ROOT,
          "client",
          "public",
          "__manus__",
          "debug-collector.js"
        );
        try {
          res.writeHead(200, { "Content-Type": "text/javascript" });
          res.end(fs.readFileSync(file, "utf-8"));
        } catch {
          res.writeHead(404);
          res.end();
        }
      });

      // POST /__manus__/logs: Browser sends logs (written directly to files)
      server.middlewares.use("/__manus__/logs", (req, res, next) => {
        if (req.method !== "POST") {
          return next();
        }

        const handlePayload = (payload: any) => {
          // Write logs directly to files
          if (payload.consoleLogs?.length > 0) {
            writeToLogFile("browserConsole", payload.consoleLogs);
          }
          if (payload.networkRequests?.length > 0) {
            writeToLogFile("networkRequests", payload.networkRequests);
          }
          if (payload.sessionEvents?.length > 0) {
            writeToLogFile("sessionReplay", payload.sessionEvents);
          }

          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ success: true }));
        };

        const reqBody = (req as { body?: unknown }).body;
        if (reqBody && typeof reqBody === "object") {
          try {
            handlePayload(reqBody);
          } catch (e) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ success: false, error: String(e) }));
          }
          return;
        }

        let body = "";
        req.on("data", chunk => {
          body += chunk.toString();
        });

        req.on("end", () => {
          try {
            const payload = JSON.parse(body);
            handlePayload(payload);
          } catch (e) {
            res.writeHead(400, { "Content-Type": "application/json" });
            res.end(JSON.stringify({ success: false, error: String(e) }));
          }
        });
      });
    },
  };
}

// -----------------------------------------------------------------------------
// Host/IDE tooling must never reach production output.
//
// Host-specific editor plugins are intentionally absent from the live repo:
// they are not application code and expand the development-server surface.
// The dev log collector lives in
// `client/public/__manus__`, which is deliberately NOT the shipped publicDir,
// and is served in dev through a middleware instead (see the plugin above), so
// it is dropped from the build output too.
// -----------------------------------------------------------------------------
/**
 * Optional Umami analytics tag.
 *
 * The tracker was previously hard-coded into `client/index.html` as
 * `%VITE_ANALYTICS_ENDPOINT%/umami`. With those env vars unset Vite leaves the
 * placeholder literal, so every page load requested a bogus relative URL that
 * the SPA fallback answered with HTML — a guaranteed 404-ish fetch plus a
 * "script loaded as stylesheet/module" console error on each view. Injecting
 * here means the tag only exists when it can actually work.
 */
function vitePluginOptionalAnalytics(
  env: Record<string, string | undefined>
): Plugin {
  const endpoint = (env.VITE_ANALYTICS_ENDPOINT ?? "").replace(/\/+$/, "");
  const websiteId = env.VITE_ANALYTICS_WEBSITE_ID ?? "";
  const enabled = /^https?:\/\//.test(endpoint) && websiteId.length > 0;
  return {
    name: "optional-analytics-tag",
    transformIndexHtml(html) {
      if (!enabled) return html;
      return {
        html,
        tags: [
          {
            tag: "script",
            attrs: {
              defer: true,
              src: `${endpoint}/umami`,
              "data-website-id": websiteId,
            },
            injectTo: "body",
          },
        ],
      };
    },
  };
}

/**
 * Workers Assets reads a `_headers` file from the root of the assets directory
 * to set response headers. In the hybrid topology the edge answers every static
 * request *without* invoking the worker, so Express never gets a chance to set
 * these — they must travel with the deployed assets. Mirrors the policy in
 * `server/_core/app.ts` so both deploy targets behave identically.
 */
const EDGE_ASSET_CACHE_HEADERS = [
  "# Content-hashed chunks are safe to pin for a year (browser + edge).",
  "/assets/*",
  "  Cache-Control: public, max-age=31536000, immutable",
  "",
  "# صور المنتجات والعلامة والتصنيفات ملفات ثابتة داخل مجلدات مؤرخة. أسبوع في",
  "# المتصفح يقلل الطلبات المتكررة ويبقي إعادة التحقق أسبوعية لو تغيرت صورة.",
  "/products/*",
  "  Cache-Control: public, max-age=604800",
  "/brand/*",
  "  Cache-Control: public, max-age=604800",
  "/categories/*",
  "  Cache-Control: public, max-age=604800",
  "",
].join("\n");

/*
 * Measured against workerd (wrangler 4.127.1), because the shape of this file is
 * counter-intuitive:
 *   - Rules ACCUMULATE, they never override. Declaring `Cache-Control: no-cache`
 *     on `/*` produced `no-cache, public, max-age=31536000, immutable` on hashed
 *     assets — the no-cache silently defeated a year of immutability.
 *   - `!`-negated paths are NOT supported; `!/assets/*` was parsed as a literal
 *     path and appended a second `no-cache`.
 *   - HTML needs no rule at all: Workers Assets already answers unmatched paths
 *     with `Cache-Control: public, max-age=0, must-revalidate`, which revalidates
 *     every view (cheap 304 via ETag) and makes a deploy visible immediately.
 * So: security headers on /*, and Cache-Control only where it differs.
 */
function vitePluginEdgeHeaders(): Plugin {
  return {
    name: "edge-headers",
    apply: "build",
    enforce: "post",
    // CSP hashes are based on LF: normalize HTML on every OS before Vite emits
    // it, avoiding different inline-script hashes on Windows and Linux CI.
    transformIndexHtml(html) {
      return html.replace(/\r\n/g, "\n");
    },
    closeBundle() {
      const outDir = path.resolve(import.meta.dirname, "dist", "public");
      if (!fs.existsSync(outDir)) return;
      // Keep a single security policy source of truth. Generating a separate
      // _headers literal here previously discarded public/_headers on every build.
      const securityHeaders = fs.readFileSync(
        path.resolve(import.meta.dirname, "public", "_headers"),
        "utf8"
      );
      fs.writeFileSync(
        path.join(outDir, "_headers"),
        `${securityHeaders.trimEnd()}\n\n${EDGE_ASSET_CACHE_HEADERS}`,
        "utf8"
      );
    },
  };
}

/**
 * يولّد `dist/public/sitemap.xml` بعد البناء من الكتالوج المعتمد (نفس
 * snapshots الحزمة). يفشل بصمت لصالح النسخة الثابتة `public/sitemap.xml`
 * المنسوخة مسبقًا — sitemap ناقصة أفضل من فشل بناء.
 */
function vitePluginOpeningDataConsistency(): Plugin {
  return {
    name: "opening-data-consistency",
    apply: "build",
    transformIndexHtml(html) {
      const required = [
        `+${OPENING_PROFILE.contacts.whatsapp}`,
        `+${OPENING_PROFILE.contacts.landline}`,
        OPENING_PROFILE.companyName,
        OPENING_PROFILE.storeBrand,
        ...OPENING_PROFILE.branches.flatMap(branch => [
          branch.address.split("، طنطا.")[0],
          branch.city,
        ]),
      ];
      const missing = required.filter(value => !html.includes(value));
      if (missing.length > 0) {
        throw new Error(
          `Opening data consistency gate failed. Missing canonical values: ${missing.join(" | ")}`
        );
      }
      return html;
    },
  };
}

function vitePluginSitemap(): Plugin {
  return {
    name: "sitemap-build",
    apply: "build",
    enforce: "post",
    async closeBundle() {
      const outDir = path.resolve(import.meta.dirname, "dist", "public");
      if (!fs.existsSync(outDir)) return;
      try {
        const { count } = await writeSitemap(path.resolve(import.meta.dirname), outDir);
        console.log(`[sitemap] dist/public/sitemap.xml → ${count} URLs`);
      } catch (error) {
        throw new Error(`[sitemap] generation failed: ${String(error)}`);
      }
    },
  };
}

/** الصفحات التعريفية والسياسات: مسارات حقيقية تُبنى لها نسخة HTML أول. */
const SITE_PAGE_ROUTES = ["/about", "/contact", "/shipping", "/returns", "/privacy", "/terms"] as const;

/** صفحات التصنيفات مبنية من نفس مصدر نص التصنيفات الذي تعرضه الواجهة. */
const CATEGORY_ROUTES = CATEGORY_PAGES.map(page => categoryPath(page.slug));
const GUIDE_ROUTES = ["/guides", ...GUIDES.map(guide => guidePath(guide.slug))];

const SPA_ROUTES = [
  "/products", "/popup", "/popup/videos", "/rewards", "/vip", "/vip/terms",
  "/vip/privacy", "/vip/staff-register", "/vip/qr-test", "/account", "/account/login",
  "/account/profile", "/account/addresses", "/account/wishlist", "/account/vip", "/account/settings",
  "/admin", "/admin/dashboard", "/admin/products", "/admin/categories", "/admin/inventory",
  "/admin/content", "/admin/whatsapp", "/admin/quality", "/admin/reports", "/admin/customers",
  "/admin/users", "/admin/audit-log", "/admin/settings", "/admin/product-intake",
  "/admin/vip-operations", "/admin/reviews", "/admin/search", "/admin/leads", "/admin/vip",
  "/admin/staff", "/admin/activity", "/admin/diagnostics",
] as const;

/**
 * Cloudflare Pages treats a Vite build without a top-level 404.html as an SPA and
 * returns index.html with HTTP 200 for every unknown path. Emit explicit HTML
 * shells for every real client route plus a 404 shell, so known deep links stay
 * 200 while unknown URLs receive a real HTTP 404.
 */
function vitePluginSpaRouteShells(): Plugin {
  return {
    name: "spa-route-shells",
    apply: "build",
    enforce: "post",
    async closeBundle() {
      const outDir = path.resolve(import.meta.dirname, "dist", "public");
      const indexPath = path.join(outDir, "index.html");
      if (!fs.existsSync(indexPath)) return;
      const shell = fs.readFileSync(indexPath, "utf8");
      // The exact same approved catalog feeds the sitemap, client app and
      // initial-response HTML. Avoid orphaned product pages when JS is unavailable.
      const { products } = await generateSitemapData(path.resolve(import.meta.dirname));
      const toys = products.filter(product => !isPopUpProduct(product));
      const popup = products.filter(product => isPopUpProduct(product));
      const homeProducts = selectHomeDiscoveryProducts(toys, popup);
      // نفس اختيار HomeHero.tsx بالحرف: أول فانوس رمضان متاح هو صورة الـLCP
      // على الرئيسية، فنعلن preload لها في الـshell الأولي.
      const heroProduct = toys
        .filter(product => String(product.category || "").trim() === "فوانيس رمضان")
        .filter(product => product.availability !== "unavailable")
        .sort((a, b) => (b.rowIndex ?? 0) - (a.rowIndex ?? 0))[0];
      const heroImage = heroProduct ? heroProduct.processedImage || heroProduct.image || "" : "";
      fs.writeFileSync(indexPath, renderCatalogDiscoveryShell(shell, homeProducts, "home", productSlug, {
        preloadImage: heroImage,
        preloadSizes: "(max-width: 767px) 76vw, 40vw",
      }), "utf8");
      for (const route of [...SPA_ROUTES, ...SITE_PAGE_ROUTES, ...CATEGORY_ROUTES, ...GUIDE_ROUTES]) {
        const target = path.join(outDir, ...route.slice(1).split("/")) + ".html";
        fs.mkdirSync(path.dirname(target), { recursive: true });
        let html = renderStaticSeoShell(shell, route);
        if (route === "/products") html = renderCatalogDiscoveryShell(html, toys, "toys", productSlug);
        if (route === "/popup") html = renderCatalogDiscoveryShell(html, popup, "popup", productSlug);
        if (route.startsWith("/categories/")) {
          const slug = route.slice("/categories/".length);
          const categoryPage = CATEGORY_PAGES.find(page => page.slug === slug);
          if (!categoryPage) throw new Error("Unknown category route: " + route);
          html = renderCategorySeoShell(html, categoryPage, toys, productSlug);
        }
        fs.writeFileSync(target, html, "utf8");
      }
      // Same vetted snapshot and publication gate used by sitemap and storefront.
      // كل منتج يُكتب على رابطه المقروء (`<اسم المنتج>`)، ويبقى رابطه القديم
      // بالمعرّف الداخلي يعمل كتحويل دائم إلى الرابط المقروء.
      let legacyShells = 0;
      for (const product of products) {
        const isPopup = isPopUpProduct(product);
        const catalog = isPopup ? "popup" : "toys";
        const section = isPopup ? "popup" : "products";
        const segment = productSlug(product);
        const target = path.join(outDir, section, "p", segment + ".html");
        fs.mkdirSync(path.dirname(target), { recursive: true });
        const sameCatalog = isPopup ? popup : toys;
        const relatedInCategory = sameCatalog.filter(other =>
          other.id !== product.id && other.category === product.category
        );
        const related = (relatedInCategory.length ? relatedInCategory :
          sameCatalog.filter(other => other.id !== product.id)).slice(0, 4);
        fs.writeFileSync(target,
          renderProductSeoShell(shell, product, catalog, related, productSlug), "utf8");
        if (segment !== product.id) {
          const legacyTarget = path.join(outDir, section, "p", product.id + ".html");
          fs.writeFileSync(legacyTarget,
            renderProductRedirectShell(productPagePath(product, catalog), product.name), "utf8");
          legacyShells += 1;
        }
      }
      console.log(`[product-shells] ${products.length} approved products, ${legacyShells} legacy redirects`);
      fs.writeFileSync(path.join(outDir, "404.html"), renderStaticSeoShell(shell, "/404"), "utf8");
      // The only dynamic pathname in the SPA is the admin product editor.
      // أروابط المنتجات القديمة بالمعرّف الداخلي تُحوَّل 301 إلى الرابط المقروء،
      // فلا ينكسر أي رابط قديم (مواقع/واتساب/جوجل) ولا يُفهرس المعرّف.
      const legacyRedirects = [
        ...legacyProductRedirects(toys, "toys"),
        ...legacyProductRedirects(popup, "popup"),
      ];
      fs.writeFileSync(
        path.join(outDir, "_redirects"),
        [
          "/admin/products/* /admin/products 200",
          ...legacyRedirects.map(({ from, to }) => `${from} ${to} 301`),
          "",
        ].join("\n"),
        "utf8"
      );
    },
  };
}

function buildPlugins(): PluginOption[] {
  // Vite's mode only decides which .env.[mode] file wins; the analytics ids are
  // plain VITE_* vars, so merge the env dir over process.env and read them there.
  const env = {
    ...loadEnv("development", path.resolve(import.meta.dirname), ""),
    ...process.env,
  };
  return [
    react(),
    tailwindcss(),
    vitePluginManusDebugCollector(),
    vitePluginOptionalAnalytics(env),
    vitePluginOpeningDataConsistency(),
    vitePluginEdgeHeaders(),
    vitePluginSitemap(),
    vitePluginSpaRouteShells(),
  ];
}

// NOTE: this must stay a plain object, not the `defineConfig(({command}) => ({...}))`
// function form. `server/_core/vite.ts` spreads this default export into its
// programmatic dev-server options (`configFile: false`); a function there would
// silently strip plugins and path aliases from `pnpm dev`.
const plugins = buildPlugins();

export default defineConfig({
  plugins,
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
      "@shared": path.resolve(import.meta.dirname, "shared"),
      "@assets": path.resolve(import.meta.dirname, "attached_assets"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  // `public/` (جذر المشروع) هو دليل الأصول القابلة للنشر: الشعار والأيقونات
  // وصور المنتجات الحقيقية وrobots.txt وsitemap.xml وmanifest — يُنسخ كما هو
  // إلى dist/public ليُقدَّم من Workers Assets.
  // أدوات التطوير (`client/public/__manus__`) خارج هذا الدليل وتُقدَّم عبر
  // middleware في بيئة التطوير فقط (انظر vitePluginManusDebugCollector).
  publicDir: path.resolve(import.meta.dirname, "public"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    // Emit no sourcemaps in the shipped client.
    sourcemap: false,
    copyPublicDir: true,
    chunkSizeWarningLimit: 500,
  },
  server: {
    host: true,
    allowedHosts: [
      ".manuspre.computer",
      ".manus.computer",
      ".manus-asia.computer",
      ".manuscomputer.ai",
      ".manusvm.computer",
      ".e2b.app",
      "localhost",
      "127.0.0.1",
    ],
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
