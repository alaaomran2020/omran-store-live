import { MapPin, MessageCircle, Phone } from "lucide-react";
import { OPENING_PROFILE } from "@shared/openingProfile";

/**
 * شريط تواصل وثقة مضغوط: الفرع والتليفون والواتساب من نفس مصدر بيانات
 * الفتح الرسمي (OPENING_PROFILE) — لا أرقام ولا عناوين مكتوبة يدويًا.
 * يُستخدم عند نقطة القرار (صفحة منتج، تصنيف، كتالوج، صفحة العروض) لأن زائر
 * جوجل محتاج طريقة تواصل واضحة قبل ما يفكر يستفسر.
 */
export function ContactTrustStrip({
  whatsappText,
  className = "",
  tone = "light",
}: {
  whatsappText?: string;
  className?: string;
  tone?: "light" | "muted";
}) {
  const branch = OPENING_PROFILE.branches[0];
  const { whatsapp, whatsappDisplay, landline, landlineDisplay } = OPENING_PROFILE.contacts;
  const waHref = `https://wa.me/${whatsapp}${whatsappText ? `?text=${encodeURIComponent(whatsappText)}` : ""}`;
  const surface = tone === "muted" ? "bg-brand-sky/40" : "bg-white";

  return (
    <section
      aria-label="بيانات التواصل والفرع"
      className={`grid gap-2 rounded-2xl border border-brand-border ${surface} p-3 sm:grid-cols-3 sm:gap-3 ${className}`}
    >
      <p className="flex items-start gap-2 text-xs font-bold leading-6 text-brand-muted sm:text-sm">
        <MapPin size={16} className="mt-1 shrink-0 text-brand-blue" aria-hidden="true" />
        <span>
          <span className="block font-black text-brand-navy">{branch.name}</span>
          {branch.address}
        </span>
      </p>
      <a
        href={`tel:+${landline}`}
        className="flex items-center gap-2 text-xs font-black text-brand-navy underline-offset-4 hover:underline sm:text-sm"
      >
        <Phone size={16} className="shrink-0 text-brand-blue" aria-hidden="true" />
        اتصل: <span dir="ltr">{landlineDisplay}</span>
      </a>
      <a
        href={waHref}
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-2 text-xs font-black text-whatsapp hover:underline sm:text-sm"
      >
        <MessageCircle size={16} className="shrink-0" aria-hidden="true" />
        واتساب: <span dir="ltr">{whatsappDisplay}</span>
      </a>
    </section>
  );
}

export default ContactTrustStrip;
