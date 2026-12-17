import { getProductContent } from "@shared/productContent";

/**
 * محتوى صفحة المنتج الكامل (نبذة، لمين، الاستخدام، المحتويات، نصيحة، بيانات).
 * نفس النص يُبنى في HTML الأول عبر `scripts/static-seo-shell.mjs`، فلا تختلف
 * نسخة الزائر عن نسخة محرك البحث.
 */
export function ProductContentSections({ productId }: { productId: string }) {
  const content = getProductContent(productId);
  if (!content) return null;

  const sections = [
    { heading: "عن المنتج", body: content.about },
    { heading: "لمين مناسب", body: content.suits },
    { heading: "إمتى وإزاي تستخدمه", body: content.use },
    { heading: "إيه اللي جواه", body: content.inside },
    { heading: "قبل ما تطلب", body: content.tip },
  ];

  return (
    <div className="mt-4 space-y-3">
      {sections.map(section => (
        <section key={section.heading} aria-label={section.heading} className="rounded-2xl border border-brand-border bg-white p-3.5 sm:p-4">
          <h3 className="text-sm font-extrabold text-brand-navy">{section.heading}</h3>
          <p className="mt-1.5 text-sm leading-7 text-brand-muted sm:leading-8">{section.body}</p>
        </section>
      ))}
      <section aria-label="بيانات المنتج" className="rounded-2xl border border-brand-border bg-brand-cream/45 p-3.5 sm:p-4">
        <h3 className="text-sm font-extrabold text-brand-navy">بيانات المنتج</h3>
        <dl className="mt-3 grid grid-cols-2 gap-2">
          {content.facts.map(([label, value]) => (
            <div key={label} className="rounded-xl border border-brand-border bg-white p-3">
              <dt className="text-[11px] font-bold text-brand-muted">{label}</dt>
              <dd dir="auto" className="mt-1 text-xs font-extrabold text-brand-navy">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs leading-6 text-brand-muted">
          أي تفاصيل مش مذكورة فوق (زي المقاس الكامل أو الخامة أو مصدر الطاقة) مش متأكدة عندنا، وبتتأكد مع فريق المتجر على واتساب قبل الشراء.
        </p>
      </section>
    </div>
  );
}
