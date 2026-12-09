import { OPENING_PROFILE } from "@shared/openingProfile";

export const SOCIAL_EMBED_CONFIG = {
  // الحساب الرسمي: @omran_for_toys_gifts (الحساب القديم omrantoys.store مهجور ولا يُستخدم).
  instagramProfileUrl: "https://www.instagram.com/omran_for_toys_gifts/",
  instagramProfileHandle: "@omran_for_toys_gifts",
  instagramFeaturedPostUrl: "https://www.instagram.com/p/DcTpBu2lOt8/",
  // صفحة «شركة عمران التجارية» الرسمية (المعرّف القديم 61590544803396 لم يعد موجودًا).
  facebookPageUrl: "https://www.facebook.com/1184688341391558",
  popupInstagramProfileUrl: "https://www.instagram.com/popup.gifts_balloons?stkn=MmxoajAyNDNocG00",
  popupFacebookPageUrl: "https://www.facebook.com/profile.php?id=61589179737729",
  /**
   * رقم واتساب المتجر بالصيغة الدولية بدون "+" (مثال: "2010XXXXXXXX").
   * الرقم مشتق من Opening Data Source of Truth ويُستخدم كقيمة احتياطية
   * عندما لا يكون `VITE_WHATSAPP_NUMBER` مضبوطًا وقت البناء.
   * اتركه فارغًا فقط لإخفاء زر "اطلب عبر واتساب" تمامًا — لكن في الإنتاج
   * يجب أن يكون مضبوطًا، وإلا لا يُعرض زر واتساب بدل عرض رقم خاطئ.
   */
  whatsappNumber: OPENING_PROFILE.contacts.whatsapp,
} as const;

export function isOfficialMetaEmbedUrl(value: string): boolean {
  const url = new URL(value);
  return url.protocol === "https:" && ["www.instagram.com", "www.facebook.com"].includes(url.hostname);
}
