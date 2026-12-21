import { describe, expect, it } from "vitest";
import { PUBLIC_PRODUCTS_SNAPSHOT } from "@/lib/publicProductsSnapshot";

/**
 * المنتجان دول صورهم عليها ماركة تانية (IKEA) ونصوص إعلانات موردين.
 * القرار: يفضلوا منشورين بصفحاتهم، لكن آخر الكتالوج ومن غير أي ظهور مميز،
 * لحد ما صورهم الجديدة تتغير. الاختبار ده بيقفل الترتيب ده.
 */
const LAST_IN_CATALOG = ["OMR-RAM-2026-016", "OMR-RAM-2026-018"];
const LANTERN_CATEGORY = "فوانيس رمضان";
const HOME_SHOWCASE_SIZE = 8;

describe("ترتيب المنتجات اللي محتاجة صور جديدة", () => {
  it("المنتجان لسه منشورين ومش متشالين", () => {
    for (const id of LAST_IN_CATALOG) {
      const product = PUBLIC_PRODUCTS_SNAPSHOT.find(item => item.id === id);
      expect(product, `المنتج ${id} مش في الكتالوج`).toBeDefined();
      expect(product?.active).toBe(true);
    }
  });

  it("ترتيبهم بعد كل المنتجات التانية", () => {
    const others = PUBLIC_PRODUCTS_SNAPSHOT
      .filter(item => !LAST_IN_CATALOG.includes(item.id))
      .map(item => item.sortOrder ?? Number.MAX_SAFE_INTEGER);
    const highestOther = Math.max(...others.filter(value => value !== Number.MAX_SAFE_INTEGER));
    for (const id of LAST_IN_CATALOG) {
      const product = PUBLIC_PRODUCTS_SNAPSHOT.find(item => item.id === id);
      expect(product?.sortOrder ?? 0, `ترتيب ${id} لازم يكون بعد ${highestOther}`).toBeGreaterThan(highestOther);
    }
  });

  it("مش داخلين في معرض الصفحة الرئيسية (أول 8 فوانيس بالأحدث)", () => {
    const showcase = PUBLIC_PRODUCTS_SNAPSHOT
      .filter(item => item.category.trim() === LANTERN_CATEGORY)
      .sort((a, b) => b.rowIndex - a.rowIndex)
      .slice(0, HOME_SHOWCASE_SIZE)
      .map(item => item.id);
    for (const id of LAST_IN_CATALOG) {
      expect(showcase, `${id} ظاهر في الرئيسية`).not.toContain(id);
    }
  });
});
