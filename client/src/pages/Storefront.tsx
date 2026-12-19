import BrandHeader from "@/components/BrandHeader";
import HomeHero from "@/components/HomeHero";
import HomeProductShowcase from "@/components/HomeProductShowcase";
import SiteFooter from "@/components/SiteFooter";
import AnnouncementBar from "@/components/AnnouncementBar";
import { MAIN_CONTENT_ID } from "@/lib/a11y";

export default function Storefront() {
  return (
    <div dir="rtl" className="min-h-screen bg-brand-cream text-brand-ink">
      <AnnouncementBar />
      <BrandHeader />
      <main id={MAIN_CONTENT_ID} tabIndex={-1}>
        <HomeHero />
        <HomeProductShowcase />
      </main>
      <SiteFooter />
    </div>
  );
}
