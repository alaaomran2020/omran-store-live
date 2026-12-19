import { ArrowLeft, Sparkles } from "lucide-react";
import { responsiveImageSrcSet } from "@/components/ProductImage";

const campaigns = [
  {
    eyebrow: "ليالي رمضان",
    title: "فوانيس رمضان",
    image: "/products/processed/ramadan/ramadan-fanous-001-main.webp",
    alt: "فانوس من تشكيلة رمضان المعتمدة",
    href: "/products?category=" + encodeURIComponent("فوانيس رمضان") + "#feed",
  },
  {
    eyebrow: "وقت اللعب",
    title: "ألعاب الأطفال",
    image: "/categories/category-cars-approved.webp",
    alt: "مجموعة ألعاب أطفال من عمران",
    href: "/products#feed",
  },
  {
    eyebrow: "هدايا تفرّح",
    title: "هدايا رمضان",
    image: "/products/processed/ramadan/ramadan-0059-main.webp",
    alt: "اختيار من مجموعة رمضان",
    href: "/products?search=" + encodeURIComponent("هدايا رمضان") + "#feed",
  },
  {
    eyebrow: "تفاصيل البيت",
    title: "مستلزمات رمضان",
    image: "/products/processed/ramadan/ramadan-0039-main.webp",
    alt: "مستلزمات وزينة رمضانية",
    href: "/products?category=ramadan-lanterns#feed",
  },
  {
    eyebrow: "اختياراتنا ليك",
    title: "اختيارات عمران",
    image: "/products/processed/ramadan/ramadan-0065-main.webp",
    alt: "اختيار مميز من تشكيلة عمران الرمضانية",
    href: "/products#feed",
  },
] as const;

export default function RamadanCampaignGrid() {
  return (
    <section className="ramadan-campaign-section" dir="rtl" aria-labelledby="ramadan-campaign-title">
      <div className="container">
        <div className="ramadan-campaign-heading">
          <p><Sparkles size={14} className="inline-block align-middle" aria-hidden="true" /> OMRAN · RAMADAN 2027</p>
          <h2 id="ramadan-campaign-title">كل ركن في رمضان له فرحته</h2>
        </div>
        <div className="ramadan-campaign-grid">
          {campaigns.map((campaign, index) => (
            <a className="ramadan-campaign-card" href={campaign.href} key={campaign.title} aria-label={`تصفح ${campaign.title}`}>
              <img
                src={campaign.image}
                srcSet={responsiveImageSrcSet(campaign.image)}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                alt={campaign.alt}
                loading={index === 0 ? "eager" : "lazy"}
                decoding="async"
                width="640"
                height="480"
              />
              <span className="ramadan-campaign-card-copy">
                <span>{campaign.eyebrow}</span>
                <strong>{campaign.title}</strong>
                <em>اكتشف التشكيلة <ArrowLeft size={14} className="inline-block" aria-hidden="true" /></em>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
