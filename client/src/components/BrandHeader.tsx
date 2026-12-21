import { Menu, MessageCircle, Moon, Search, Sun } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { whatsappNumber } from "@/lib/productFormat";
import { useTheme } from "@/contexts/ThemeContext";

export default function BrandHeader() {
  const { theme, toggleTheme } = useTheme();
  const pathname = typeof window === "undefined" ? "/" : window.location.pathname;
  const isPopup = pathname.startsWith("/popup");
  const number = whatsappNumber();
  const whatsappMessage = isPopup
    ? "مرحبًا، أريد الاستفسار عن منتجات POP UP للهدايا والبالونات."
    : "مرحبًا، أريد الاستفسار عن فوانيس رمضان من شركة عمران التجارية.";
  const whatsappUrl = number
    ? `https://wa.me/${number}?text=${encodeURIComponent(whatsappMessage)}`
    : null;
  const navClass = (active: boolean) =>
    `inline-flex min-h-11 items-center justify-center rounded-xl px-3 text-sm font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-blue/20 ${
      active ? "bg-brand-navy text-white shadow-sm" : "text-brand-navy hover:bg-brand-sky hover:text-brand-blue"
    }`;

  return (
    <header className="premium-brand-header sticky top-0 z-40 border-b border-brand-border/80 bg-brand-surface/95 pt-[env(safe-area-inset-top)] shadow-[0_8px_30px_rgba(15,23,42,0.06)] backdrop-blur-xl">
      <div className="container py-2 sm:py-2.5">
        <div className="flex min-w-0 items-center justify-between gap-2 lg:gap-5">
          <a href="/" className="group flex min-w-0 items-center gap-2.5 sm:gap-4" aria-label="عمران تويز - الصفحة الرئيسية">
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-brand-border bg-white shadow-sm sm:h-[60px] sm:w-[60px]">
              <img src="/brand/logo-96.webp" alt="لوجو عمران" width="96" height="96" className="h-full w-full object-contain p-1.5" loading="eager" decoding="async" />
            </span>
            <span className="min-w-0">
              <span data-brand-wordmark className="block whitespace-nowrap text-xl font-black leading-tight text-brand-navy sm:text-3xl">عمران تويز</span>
              <span className="mt-0.5 block text-[11px] font-bold tracking-wide text-brand-muted sm:text-sm">شركة عمران التجارية</span>
            </span>
          </a>

          <form action="/products" method="get" role="search" className="relative hidden min-w-0 max-w-md flex-1 lg:block">
            <label htmlFor="header-product-search" className="sr-only">ابحث في منتجات عمران</label>
            <Search size={18} className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-brand-muted" aria-hidden="true" />
            <input id="header-product-search" name="search" type="search" placeholder="ابحث عن فانوس رمضان…" className="min-h-12 w-full rounded-2xl border border-brand-border bg-muted py-3 pe-11 ps-4 text-sm font-bold text-brand-ink outline-none transition placeholder:text-brand-muted focus:border-brand-blue focus:bg-white focus:ring-4 focus:ring-brand-blue/10" />
          </form>

          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={toggleTheme} className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-brand-border bg-brand-surface text-brand-navy shadow-sm transition hover:bg-brand-sky focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-blue/20" aria-label={theme === "dark" ? "تفعيل الوضع الفاتح" : "تفعيل الوضع الداكن"} title={theme === "dark" ? "الوضع الفاتح" : "الوضع الداكن"}>
              {theme === "dark" ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
            </button>
            {whatsappUrl && (
              <a href={whatsappUrl} target="_blank" rel="noreferrer" aria-label="تواصل مع عمران عبر واتساب" title="واتساب" onClick={() => trackEvent("whatsapp_click", { cta_location: "brand_header", page_location: window.location.href })} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-whatsapp px-3.5 text-sm font-black text-white shadow-sm transition hover:bg-whatsapp-hover focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-whatsapp/25">
                <MessageCircle size={18} aria-hidden="true" /><span className="hidden sm:inline">واتساب</span>
              </a>
            )}
          </div>
        </div>

        <form action="/products" method="get" role="search" className="relative mt-2 w-full lg:hidden">
          <label htmlFor="header-product-search-mobile" className="sr-only">ابحث في منتجات عمران</label>
          <Search size={17} className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-brand-muted" aria-hidden="true" />
          <input id="header-product-search-mobile" name="search" type="search" placeholder="ابحث عن فانوس رمضان…" className="min-h-11 w-full rounded-xl border border-brand-border bg-muted py-2.5 pe-10 ps-4 text-sm font-bold text-brand-ink outline-none transition placeholder:text-brand-muted focus:border-brand-blue focus:bg-white focus:ring-4 focus:ring-brand-blue/10" />
        </form>

        <nav className="mt-2 flex items-center justify-between gap-2 border-t border-brand-border/70 pt-2 lg:mt-0 lg:border-0 lg:pt-0" aria-label="أقسام المتجر">
          <div className="hidden items-center gap-1 lg:flex">
            <a href="/products" className={navClass(pathname === "/products")} aria-current={pathname === "/products" ? "page" : undefined}>لعب الأطفال</a>
            <a href="/products?category=%D9%81%D9%88%D8%A7%D9%86%D9%8A%D8%B3%20%D8%B1%D9%85%D8%B6%D8%A7%D9%86#feed" className={navClass(false)}>فوانيس رمضان</a>
            <a href="/products#b2b" className={navClass(false)}>البيع بالجملة</a>
            <a href="/#branches" className={navClass(false)}>فروعنا</a>
          </div>

          <details className="premium-mobile-nav relative lg:hidden">
            <summary className="inline-flex min-h-11 cursor-pointer list-none items-center justify-center gap-2 rounded-xl border border-brand-border bg-brand-surface px-4 text-sm font-black text-brand-navy shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-blue/20">
              <Menu size={18} aria-hidden="true" />
              القائمة
            </summary>
            <div className="premium-mobile-nav-links" aria-label="روابط المتجر">
              <a href="/products" aria-label="لعب الأطفال - قائمة الموبايل" onClick={(event) => { const menu = event.currentTarget.closest("details"); if (menu) menu.open = false; }}>لعب الأطفال</a>
              <a href="/products?category=%D9%81%D9%88%D8%A7%D9%86%D9%8A%D8%B3%20%D8%B1%D9%85%D8%B6%D8%A7%D9%86#feed" onClick={(event) => { const menu = event.currentTarget.closest("details"); if (menu) menu.open = false; }}>🏮 فوانيس رمضان</a>
              <a href="/products#b2b" onClick={(event) => { const menu = event.currentTarget.closest("details"); if (menu) menu.open = false; }}>البيع بالجملة والقطاعي</a>
              <a href="/#branches" onClick={(event) => { const menu = event.currentTarget.closest("details"); if (menu) menu.open = false; }}>عناوين الفروع ومواعيد العمل</a>
            </div>
          </details>

          <a href="/products?category=%D9%81%D9%88%D8%A7%D9%86%D9%8A%D8%B3%20%D8%B1%D9%85%D8%B6%D8%A7%D9%86#feed" className="inline-flex min-h-11 flex-1 items-center justify-center rounded-xl bg-brand-navy px-3 text-sm font-black text-white shadow-sm transition hover:bg-brand-blue focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-blue/20 lg:hidden">
            تصفح فوانيس رمضان
          </a>
          <div className="hidden lg:flex lg:items-center lg:gap-1">
            <a href="/products#b2b" className={navClass(false)}>الجملة B2B</a>
            <a href="/#branches" className={navClass(false)}>الفروع</a>
          </div>
        </nav>
      </div>
    </header>
  );
}
