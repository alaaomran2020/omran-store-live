import { ProductImage } from "@/components/ProductImage";
import { getInitialProductsSnapshot } from "@/lib/productsClient";
import { productPagePath } from "@shared/productPaths";
import { ArrowLeft, MessageCircle, MoonStar } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { whatsappNumber } from "@/lib/productFormat";

const LANTERN_CATEGORY = "فوانيس رمضان";

export default function HomeHero() {
  const featured = getInitialProductsSnapshot().products
    .filter(product => product.category.trim() === LANTERN_CATEGORY)
    .filter(product => product.availability !== "unavailable")
    .sort((a, b) => b.rowIndex - a.rowIndex)
    .slice(0, 3);
  const number = whatsappNumber();
  const whatsappUrl = number
    ? `https://wa.me/${number}?text=${encodeURIComponent("مرحبًا، أريد الاستفسار عن فوانيس رمضان من شركة عمران التجارية.")}`
    : null;

  return (
    <section
      data-omran-hero
      data-ramadan-2027-hero
      data-home-focus="ramadan-lanterns"
      className="premium-home-hero ramadan-2027-hero border-b border-brand-border"
      aria-labelledby="home-hero-title"
    >
      <div className="container premium-hero-layout">
        <div className="premium-hero-copy ramadan-hero-copy">
          <p className="ramadan-hero-kicker"><MoonStar size={16} aria-hidden="true" /> رمضان 2027 · شركة عمران التجارية</p>
          <h1
            id="home-hero-title"
            className="mt-3 text-3xl font-bold leading-[1.22] text-brand-navy sm:text-4xl"
          >
            <span className="block">فوانيس رمضان</span>
            <span className="block ramadan-hero-title-accent">نور وفرحة مع عمران</span>
          </h1>
          <p className="mt-4 max-w-xl text-sm font-bold leading-7 text-brand-muted sm:text-lg sm:leading-8">
            اكتشف تشكيلة فوانيس رمضان المعتمدة من شركة عمران التجارية. للاستفسار عن المقاسات والأسعار والتوافر، تواصل معنا مباشرة.
          </p>
          <p className="ramadan-hero-mobile-copy mt-2 text-[13px] font-bold leading-6 text-brand-muted sm:hidden">تشكيلة فوانيس رمضان المعتمدة من عمران، والاستفسار عن السعر والمقاس على واتساب.</p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
            <a
              href={`/products?category=${encodeURIComponent(LANTERN_CATEGORY)}#feed`}
              className="omran-pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-brand-navy px-6 py-3 text-sm font-black text-white shadow-[0_10px_24px_rgba(18,59,109,.16)] hover:bg-brand-navy/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-blue/25 sm:text-base"
            >
              تصفح كل الفوانيس
              <ArrowLeft size={18} aria-hidden="true" />
            </a>
            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() =>
                  trackEvent("whatsapp_click", {
                    cta_location: "home_hero",
                    page_location: window.location.href,
                  })
                }
                className="omran-pressable inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-whatsapp px-6 py-3 text-sm font-black text-white hover:bg-whatsapp-hover focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-whatsapp/25 sm:text-base"
              >
                <MessageCircle size={18} aria-hidden="true" />
                اسأل على واتساب
              </a>
            )}
          </div>
        </div>
        {featured.length > 0 && (
          <div className="premium-hero-showcase" role="region" aria-label="فوانيس رمضان من عمران">
            <div className="premium-showcase-label"><span>تشكيلة فوانيس رمضان</span><span lang="en" dir="ltr">OMRAN / RAMADAN LANTERNS</span></div>
            <div className="premium-showcase-grid">
              {featured.map((product, index) => (
                <a key={product.id} href={productPagePath(product.id, "toys")} className={`premium-hero-product ${index === 0 ? "premium-hero-product-main" : ""}`}>
                  <div className="premium-hero-media"><ProductImage product={product} priority={index === 0} className="h-full w-full object-contain" sizesHint={index === 0 ? "(max-width: 767px) 76vw, 40vw" : "(max-width: 767px) 34vw, 20vw"} /></div>
                  <div className="premium-hero-caption"><h2>{product.name}</h2><ArrowLeft size={18} aria-hidden="true" /></div>
                </a>
              ))}
            </div>
            <p className="premium-showcase-footnote">فوانيس تنوّر ليالي رمضان.</p>
          </div>
        )}
      </div>
    </section>
  );
}
