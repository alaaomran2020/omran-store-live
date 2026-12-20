import { Gift } from "lucide-react";
import AnnouncementBar from "@/components/AnnouncementBar";
import BrandHeader from "@/components/BrandHeader";
import { SeoMetadata } from "@/components/SeoMetadata";
import SiteFooter from "@/components/SiteFooter";
import { MAIN_CONTENT_ID } from "@/lib/a11y";
import { ContactTrustStrip } from "@/components/ContactTrustStrip";

export default function Rewards() {
  return (
    <div dir="rtl" className="min-h-screen bg-brand-cream text-brand-ink">
      <SeoMetadata path="/rewards" title="مزايا وعروض العملاء | شركة عمران التجارية" description="تابع صفحة مزايا وعروض العملاء في عمران تويز من شركة عمران التجارية، واطلع على المعلومات المنشورة عن المزايا والعروض عند تحديث الصفحة." />
      <AnnouncementBar />
      <BrandHeader />
      <main id={MAIN_CONTENT_ID} tabIndex={-1} className="container py-10 sm:py-16">
        <div className="mx-auto max-w-3xl rounded-3xl border border-brand-border bg-white p-6 shadow-sm sm:p-10">
          <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-yellow/25 text-brand-navy"><Gift aria-hidden="true" /></span>
          <p className="mt-5 text-sm font-bold text-brand-blue">مميزات عمران تويز</p>
          <h1 className="mt-2 text-3xl font-black text-brand-navy">مزايا وعروض مخصوصة لعملاء عمران تويز</h1>
          <p className="mt-4 leading-8 text-brand-muted">تابع الصفحة عشان تعرف أحدث المزايا والعروض الخاصة المتاحة لعملائنا.</p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <a
              href="/products"
              className="omran-pressable inline-flex min-h-12 items-center justify-center rounded-2xl bg-brand-navy px-6 py-3 text-sm font-black text-white hover:bg-brand-navy/90 sm:text-base"
            >
              تصفح كل المنتجات
            </a>
            <a
              href="/categories/fawanis-ramadan"
              className="omran-pressable inline-flex min-h-12 items-center justify-center rounded-2xl border border-brand-border bg-white px-6 py-3 text-sm font-black text-brand-navy hover:bg-brand-sky/40 sm:text-base"
            >
              شوف فوانيس رمضان
            </a>
          </div>
        </div>
        <ContactTrustStrip
          className="mx-auto mt-4 max-w-3xl"
          whatsappText="مرحبًا، أريد معرفة العروض والمزايا المتاحة لعملاء عمران تويز."
        />
      </main>
      <SiteFooter />
    </div>
  );
}
