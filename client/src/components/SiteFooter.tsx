import { Facebook, Instagram, MessageCircle, ShieldCheck, Store, ExternalLink, BadgeCheck, MapPin, Phone } from "lucide-react";
import { SOCIAL_EMBED_CONFIG } from "@/lib/socialEmbeds";
import { whatsappNumber } from "@/lib/productFormat";
import { STORE_BRANCHES, STORE_CONTACT } from "@shared/storeContent";
import VipSignup from "@/components/VipSignup";

export const FOOTER_NAVIGATION = [
  { label: "الرئيسية", href: "/" },
  { label: "لعب الأطفال", href: "/products" },
  { label: "مزايا وعروض", href: "/rewards" },
] as const;

/** صفحات التعريف والسياسات — مربوطة من الفوتر عشان الزائر ومحرك البحث يلاقوها. */
export const FOOTER_INFO_NAVIGATION = [
  { label: "من نحن", href: "/about" },
  { label: "تواصل معنا", href: "/contact" },
  { label: "الشحن والتوصيل", href: "/shipping" },
  { label: "الاستبدال والاسترجاع", href: "/returns" },
  { label: "سياسة الخصوصية", href: "/privacy" },
  { label: "الشروط والأحكام", href: "/terms" },
] as const;

const whatsappUrl = (() => {
  const number = whatsappNumber();
  if (!number) return null;
  const text = encodeURIComponent("مرحبًا، أريد الاستفسار عن منتجات شركة عمران التجارية.");
  return `https://wa.me/${number}?text=${text}`;
})();

type SiteFooterProps = {
  socialBrand?: "omran" | "popup";
};

function getSocialLinks(socialBrand: "omran" | "popup") {
  if (socialBrand === "popup") {
    return [
      {
        label: "Instagram",
        account: "@popup.gifts_balloons",
        href: SOCIAL_EMBED_CONFIG.popupInstagramProfileUrl,
        icon: Instagram,
        accent: "from-fuchsia-500/20 via-pink-500/10 to-orange-400/10",
      },
      {
        label: "Facebook",
        account: "POP UP – Gifts & Balloons",
        href: SOCIAL_EMBED_CONFIG.popupFacebookPageUrl,
        icon: Facebook,
        accent: "from-blue-500/20 via-sky-500/10 to-cyan-400/10",
      },
    ] as const;
  }

  return [
    {
      label: "Instagram",
      account: SOCIAL_EMBED_CONFIG.instagramProfileHandle,
      href: SOCIAL_EMBED_CONFIG.instagramProfileUrl,
      icon: Instagram,
      accent: "from-fuchsia-500/20 via-pink-500/10 to-orange-400/10",
    },
    {
      label: "Facebook",
      account: "شركة عمران التجارية",
      href: SOCIAL_EMBED_CONFIG.facebookPageUrl,
      icon: Facebook,
      accent: "from-blue-500/20 via-sky-500/10 to-cyan-400/10",
    },
    ...(whatsappUrl
      ? [{
          label: "WhatsApp",
          account: "تواصل مباشر",
          href: whatsappUrl,
          icon: MessageCircle,
          accent: "from-emerald-500/20 via-green-500/10 to-lime-400/10",
        }]
      : []),
  ] as const;
}

function FooterBrand() {
  return (
    <section aria-labelledby="footer-brand-title" className="lg:max-w-md">
      <a
        href="/"
        className="group inline-flex min-h-14 items-center gap-3 rounded-2xl focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/20"
        aria-label="شركة عمران التجارية - الصفحة الرئيسية"
      >
        <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/15 bg-white shadow-sm transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-lg">
          <img src="/brand/logo.png" alt="لوجو عمران" className="h-full w-full object-contain p-1.5" loading="lazy" decoding="async" />
        </span>
        <span>
          <span id="footer-brand-title" className="block text-xl font-black tracking-tight text-white sm:text-2xl">
            شركة عمران التجارية
          </span>
          <span className="mt-0.5 block text-xs font-bold text-white/60 sm:text-sm">لعب أطفال - هدايا</span>
        </span>
      </a>

      <p className="mt-5 max-w-sm text-sm font-medium leading-7 text-white/72 sm:text-[15px]">
        لعب أطفال وهدايا — فرحة تبدأ من الاختيار، مع صور وتفاصيل تساعدك تختار والتواصل مباشرة عبر واتساب.
      </p>

      <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-2 text-xs font-bold text-white/65">
        <ShieldCheck size={16} aria-hidden="true" />
        اختار اللي يناسبك واسألنا مباشرة على واتساب
      </div>
    </section>
  );
}

function FooterNavigation() {
  return (
    <nav aria-labelledby="footer-nav-title">
      <h2 id="footer-nav-title" className="text-sm font-black text-white">تصفح المتجر</h2>
      <ul className="mt-4 space-y-1.5">
        {FOOTER_NAVIGATION.map(link => (
          <li key={link.href}>
            <a
              href={link.href}
              className="inline-flex min-h-11 items-center rounded-xl px-2 text-sm font-bold text-white/68 transition duration-200 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/15"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function FooterInfoNavigation() {
  return (
    <nav aria-labelledby="footer-info-title">
      <h2 id="footer-info-title" className="text-sm font-black text-white">معلومات وسياسات</h2>
      <ul className="mt-4 space-y-1.5">
        {FOOTER_INFO_NAVIGATION.map(link => (
          <li key={link.href}>
            <a
              href={link.href}
              className="inline-flex min-h-11 items-center rounded-xl px-2 text-sm font-bold text-white/68 transition duration-200 hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/15"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function FooterCompanyInfo() {
  return (
    <section aria-labelledby="footer-company-title">
      <h2 id="footer-company-title" className="text-sm font-black text-white">شركة عمران التجارية</h2>
      <div className="mt-4 space-y-3">
        <p className="flex items-start gap-2.5 text-sm font-semibold leading-6 text-white/68">
          <Store size={17} className="mt-1 shrink-0 text-brand-yellow" aria-hidden="true" />
          <span>المتجر الرسمي: omrantoys.store</span>
        </p>
        <address className="space-y-2 not-italic">
          {STORE_BRANCHES.map((branch, index) => (
            <p key={branch.id} className="flex items-start gap-2.5 text-sm font-semibold leading-6 text-white/68">
              <MapPin size={17} className="mt-1 shrink-0 text-brand-yellow" aria-hidden="true" />
              <span>
                <strong className="text-white/85">
                  {index === 0 ? "الفرع الرئيسي: " : `${branch.name}: `}
                </strong>
                {branch.address}
              </span>
            </p>
          ))}
          <a href={`tel:+${STORE_CONTACT.whatsapp}`} className="flex min-h-11 items-center gap-2.5 rounded-xl px-1 text-sm font-bold text-white/75 transition hover:text-white focus-visible:ring-4 focus-visible:ring-white/15">
            <MessageCircle size={17} className="shrink-0 text-[#62e998]" aria-hidden="true" />
            <span dir="ltr">{STORE_CONTACT.whatsappDisplay}</span>
            <span aria-hidden="true"> — </span>
            <span className="text-xs text-white/50">موبايل وواتساب</span>
          </a>
          <a href={`tel:+${STORE_CONTACT.landline}`} className="flex min-h-11 items-center gap-2.5 rounded-xl px-1 text-sm font-bold text-white/75 transition hover:text-white focus-visible:ring-4 focus-visible:ring-white/15">
            <Phone size={17} className="shrink-0 text-brand-yellow" aria-hidden="true" />
            <span dir="ltr">{STORE_CONTACT.landlineDisplay}</span>
            <span aria-hidden="true"> — </span>
            <span className="text-xs text-white/50">أرضي</span>
          </a>
        </address>
        {whatsappUrl && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-whatsapp px-4 py-2.5 text-sm font-black text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:bg-whatsapp-hover hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-whatsapp/25"
          >
            <MessageCircle size={18} aria-hidden="true" />
            تواصل عبر واتساب
            <ExternalLink size={14} aria-hidden="true" />
          </a>
        )}
      </div>
    </section>
  );
}

function FooterSocial({ socialBrand }: { socialBrand: "omran" | "popup" }) {
  const socialLinks = getSocialLinks(socialBrand);
  const brandLabel = socialBrand === "popup" ? "POP UP – Gifts & Balloons" : "شركة عمران التجارية";

  return (
    <section aria-labelledby="footer-social-title">
      <div className="flex items-center gap-2">
        <h2 id="footer-social-title" className="text-sm font-black text-white">الحسابات الرسمية</h2>
        <BadgeCheck size={17} className="text-brand-yellow" aria-hidden="true" />
      </div>
      <p className="mt-2 text-xs font-semibold leading-6 text-white/55">
        تابع {brandLabel} من الروابط الرسمية المعتمدة داخل المتجر.
      </p>
      <div className="mt-4 grid gap-2.5">
        {socialLinks.map(({ label, account, href, icon: Icon, accent }) => (
          <a
            key={`${socialBrand}-${label}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={`group relative flex min-h-14 items-center justify-between gap-3 overflow-hidden rounded-2xl border border-white/12 bg-gradient-to-l ${accent} px-3.5 py-3 text-white shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-white/30 hover:shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/20`}
          >
            <span className="absolute inset-0 bg-white/[0.025] opacity-0 transition group-hover:opacity-100" aria-hidden="true" />
            <span className="relative flex min-w-0 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.09] text-white shadow-sm transition group-hover:scale-105 group-hover:bg-white/[0.14]">
                <Icon size={19} aria-hidden="true" />
              </span>
              <span className="min-w-0 text-start">
                <span className="flex items-center gap-1.5 text-sm font-black">
                  {label}
                  <BadgeCheck size={14} className="text-brand-yellow" aria-hidden="true" />
                </span>
                <span className="mt-0.5 block break-words text-xs font-semibold leading-5 text-white/65">{account}</span>
              </span>
            </span>
            <span className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-black/10 text-white/45 transition group-hover:border-white/20 group-hover:bg-white/10 group-hover:text-white">
              <ExternalLink size={14} aria-hidden="true" />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

function FooterBottom() {
  const currentYear = new Date().getFullYear();

  return (
    <div className="border-t border-white/10 bg-black/10">
      <div className="container flex flex-col items-center justify-between gap-3 py-4 text-center sm:min-h-16 sm:flex-row sm:text-start">
        <p className="text-xs font-semibold leading-6 text-white/55 sm:text-sm">
          © {currentYear} شركة عمران التجارية. جميع الحقوق محفوظة.
        </p>
        <a
          href="/"
          className="inline-flex min-h-11 items-center rounded-lg px-2 text-xs font-bold text-white/55 transition hover:bg-white/[0.05] hover:text-white/75 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/10"
        >
          omrantoys.store · شركة عمران التجارية
        </a>
      </div>
    </div>
  );
}

export default function SiteFooter({ socialBrand = "omran" }: SiteFooterProps) {
  return (
    <footer dir="rtl" className="relative overflow-hidden border-t border-brand-navy bg-brand-navy text-white">
      <VipSignup source={socialBrand} />

      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-brand-yellow/70 to-transparent" aria-hidden="true" />
      <div className="pointer-events-none absolute -start-24 top-8 hidden h-48 w-48 sm:block rounded-full bg-brand-blue/20 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -end-24 bottom-20 hidden h-56 w-56 sm:block rounded-full bg-brand-yellow/10 blur-3xl" aria-hidden="true" />

      <div className="container relative grid gap-9 py-10 sm:grid-cols-2 sm:gap-10 sm:py-12 lg:grid-cols-[1.25fr_.6fr_.8fr_1.15fr_1fr] lg:gap-8 lg:py-14">
        <FooterBrand />
        <FooterNavigation />
        <FooterInfoNavigation />
        <FooterCompanyInfo />
        <FooterSocial socialBrand={socialBrand} />
      </div>

      <FooterBottom />
    </footer>
  );
}
