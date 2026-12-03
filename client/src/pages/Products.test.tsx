// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import Products from "@/pages/Products";
import { PUBLIC_PRODUCTS_SNAPSHOT } from "@/lib/publicProductsSnapshot";
import { POPUP_PRODUCTS_SNAPSHOT } from "@/lib/popupProductsSnapshot";
import { displayCategoryName } from "@shared/taxonomy";

function renderCatalog(catalog: "toys" | "popup" = "toys") {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: 0 } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <Products catalog={catalog} />
    </QueryClientProvider>
  );
}

const cards = () => screen.getAllByTestId("product-card");

/**
 * نداءات الشبكة الوحيدة المسموح بها من صفحة الكتالوج هي بصمات القياس
 * (POST إلى بوابة العمليات). أي نداء قراءة كتالوج (GET أو `action=catalog`)
 * يعني عودة اعتماد خارجي على مصدر منتجات حي.
 */
const catalogNetworkCalls = () =>
  (fetch as unknown as { mock: { calls: [string, { method?: string }?][] } }).mock.calls.filter(
    ([url, init]) =>
      String(url).includes("catalog") || (init?.method ?? "GET").toUpperCase() === "GET"
  );
const initialVisibleCount = Math.min(24, PUBLIC_PRODUCTS_SNAPSHOT.length);
const newestProducts = [...PUBLIC_PRODUCTS_SNAPSHOT].sort((a, b) => b.rowIndex - a.rowIndex);

beforeEach(() => {
  window.history.replaceState({}, "", "/products");
  vi.stubEnv("VITE_WHATSAPP_NUMBER", "201000000000");
  // أي نداء شبكة أثناء عرض الكتالوج يعتبر فشلًا معماريًا: الكتالوج مُجمَّع داخل الحزمة.
  vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("no network is allowed for the catalog"))));
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("كتالوج المنتجات مع fallback محلي", () => {
  it.each([
    ["toys", "لعب الأطفال"],
    ["lanterns", "فوانيس رمضان"],
    ["ramadan-linens", "مفارش رمضان"],
  ])("opens the homepage filter %s directly", (slug, label) => {
    window.history.replaceState({}, "", "/products?category=" + slug + "#feed");
    renderCatalog();
    const expected = newestProducts.filter(product => {
      const name = displayCategoryName(product.category);
      return slug === "toys" ? !["فوانيس رمضان", "مفارش رمضان", "رمضان"].includes(name) : name === label;
    });
    expect(expected.length).toBeGreaterThan(0);
    expect(cards().map(card => card.dataset.productId)).toEqual(expected.slice(0, 24).map(product => product.id));
  });

  it("يعرض landmark واحد باسم main-content يطابق هدف رابط التخطي", async () => {
    renderCatalog();
    await waitFor(() => expect(cards()).toHaveLength(initialVisibleCount));

    const mains = document.querySelectorAll("main");
    expect(mains).toHaveLength(1);
    expect(mains[0].getAttribute("id")).toBe("main-content");
    expect(screen.getByRole("main")).toBe(mains[0]);
  });

  it("يعرض الكتالوج المعتمد من المستودع دون أي نداء شبكة", async () => {
    renderCatalog();
    await waitFor(() => expect(cards()).toHaveLength(initialVisibleCount));
    expect(screen.queryByRole("banner")).toBeNull();
    expect(screen.queryByRole("contentinfo")).toBeNull();
    expect(screen.queryByRole("heading", { name: "شوف اللعبة وهي بتشتغل قبل الاستفسار" })).toBeNull();
    expect(cards().map(card => card.getAttribute("data-product-id"))).toEqual(
      newestProducts.slice(0, initialVisibleCount).map(product => product.id)
    );
    expect(within(cards()[0]).getByText("اسأل عن التوفر")).toBeTruthy();
    expect(within(cards()[0]).getByRole("link", { name: "اسأل عن السعر" })).toBeTruthy();
    expect(catalogNetworkCalls()).toEqual([]);
  });

  it("يعرض المنتجات المضافة حديثًا أولًا ويمكن الرجوع لترتيب الكتالوج", async () => {
    renderCatalog();
    await waitFor(() => expect(cards()).toHaveLength(initialVisibleCount));
    expect(cards()[0].getAttribute("data-product-id")).toBe(newestProducts[0].id);
    expect(cards().slice(0, 3).map(card => card.getAttribute("data-product-id"))).toEqual(
      newestProducts.slice(0, 3).map(product => product.id)
    );

    cleanup();
    window.history.replaceState({}, "", "/products?sort=catalog");
    renderCatalog();
    await waitFor(() => expect(cards()).toHaveLength(initialVisibleCount));
    expect(cards().map(card => card.getAttribute("data-product-id"))).toEqual(
      PUBLIC_PRODUCTS_SNAPSHOT.slice(0, initialVisibleCount).map(product => product.id)
    );
  });

  it("يعرض قسم رمضان بصوره وأجوائه مع زر السؤال عن السعر دون فلتر سن أو شراء مباشر", async () => {
    window.history.replaceState({}, "", "/products?category=ramadan-lanterns");
    renderCatalog();
    await waitFor(() => expect(cards()).toHaveLength(21));
    expect(cards().every(card => card.getAttribute("data-product-id")?.startsWith("OMR-RAM-"))).toBe(true);
    expect(screen.getByRole("heading", { name: "زينة رمضان وتفاصيل تفرّح البيت" })).toBeTruthy();
    expect(screen.getByRole("heading", { name: "منتجات رمضان" })).toBeTruthy();
    expect(screen.queryByText("اختار حسب السن")).toBeNull();
    expect(screen.queryByText("قسم رمضان جاهز — المنتجات قيد التجهيز")).toBeNull();
    const link = within(cards()[0]).getByRole("link", { name: "اسأل عن السعر" }) as HTMLAnchorElement;
    expect(decodeURIComponent(link.href)).toContain("السعر");
    expect(decodeURIComponent(link.href)).toContain("التوفر");
    expect(screen.queryByRole("button", { name: /أضف للسلة|شراء الآن/ })).toBeNull();
    expect(catalogNetworkCalls()).toEqual([]);
  });

  it("يبحث ويفلتر داخل البيانات المتاحة", async () => {
    renderCatalog();
    await waitFor(() => expect(cards()).toHaveLength(initialVisibleCount));

    const target = PUBLIC_PRODUCTS_SNAPSHOT[0];
    fireEvent.change(screen.getByTestId("product-search"), {
      target: { value: target.name },
    });
    await waitFor(() => expect(screen.getByText(target.name)).toBeTruthy());

    fireEvent.click(screen.getByRole("button", { name: new RegExp(displayCategoryName(target.category)) }));
    expect(cards().every(card => {
      const id = card.getAttribute("data-product-id");
      return PUBLIC_PRODUCTS_SNAPSHOT.find(product => product.id === id)?.category === target.category;
    })).toBe(true);
  });

  it("يفتح تفاصيل المنتج من رابط ثابت", async () => {
    const target = PUBLIC_PRODUCTS_SNAPSHOT[0];
    window.history.replaceState({}, "", `/products?product=${encodeURIComponent(target.id)}`);
    renderCatalog();

    const dialog = await screen.findByTestId("product-details");
    expect(within(dialog).getAllByText(target.name).length).toBeGreaterThan(0);
  });

  it("يرجع لنفس نتائج البحث والفرز بعد غلق تفاصيل منتج بدون تغيير رابط المنتج", async () => {
    const target = newestProducts[0];
    const listingUrl = `/products?search=${encodeURIComponent(target.name)}&sort=name-desc`;
    window.history.replaceState({}, "", listingUrl);
    renderCatalog();
    await waitFor(() => expect(cards().length).toBeGreaterThan(0));
    const filteredIds = cards().map(card => card.getAttribute("data-product-id"));
    expect(filteredIds.length).toBeLessThan(initialVisibleCount);

    fireEvent.click(within(cards()[0]).getByRole("link", { name: "التفاصيل" }));
    await waitFor(() => expect(screen.getByTestId("product-details")).toBeTruthy());
    expect(window.location.pathname).toBe(`/products/p/${encodeURIComponent(filteredIds[0]!)}`);
    expect(window.location.search).toBe("");

    fireEvent.click(screen.getByRole("button", { name: "إغلاق" }));
    await waitFor(() => expect(screen.queryByTestId("product-details")).toBeNull());
    expect(window.location.pathname + window.location.search).toBe(listingUrl);
    expect((screen.getByTestId("product-search") as HTMLInputElement).value).toBe(target.name);
    expect(cards().map(card => card.getAttribute("data-product-id"))).toEqual(filteredIds);
  });

  it("يحافظ على سلوك الرابط المباشر: إغلاق المنتج يرجع للكتالوج فقط", async () => {
    const target = PUBLIC_PRODUCTS_SNAPSHOT[0];
    window.history.replaceState({}, "", `/products/p/${encodeURIComponent(target.id)}`);
    renderCatalog();
    await screen.findByTestId("product-details");

    fireEvent.click(screen.getByRole("button", { name: "إغلاق" }));
    await waitFor(() => expect(screen.queryByTestId("product-details")).toBeNull());
    expect(window.location.pathname).toBe("/products");
    expect(window.location.search).toBe("");
  });

  it("يبني رابط واتساب للاستفسار عن السعر والتوفر مع بقاء fallback الكتالوج مستقلًا", async () => {
    renderCatalog();
    await waitFor(() => expect(cards()).toHaveLength(initialVisibleCount));

    const links = screen.getAllByRole("link", { name: /اسأل عن السعر|استفسر عن/ }) as HTMLAnchorElement[];
    expect(links[0].href).toContain("wa.me/201000000000");
    expect(decodeURIComponent(links[0].href)).toContain(newestProducts[0].name);
    expect(catalogNetworkCalls()).toEqual([]);
    expect(screen.queryByText(/طلبك|إضافة للسلة|أضف لطلبك|مقارنة المنتجات/)).toBeNull();
  });

  it("يرسم النتائج على دفعات بدل تحميل كل بطاقات الكتالوج دفعة واحدة", async () => {
    renderCatalog();
    await waitFor(() => expect(cards()).toHaveLength(initialVisibleCount));

    if (PUBLIC_PRODUCTS_SNAPSHOT.length > initialVisibleCount) {
      while (cards().length < PUBLIC_PRODUCTS_SNAPSHOT.length) {
        const previous = cards().length;
        fireEvent.click(screen.getByRole("button", { name: "عرض منتجات أكتر" }));
        await waitFor(() => expect(cards().length).toBeGreaterThan(previous));
      }
      expect(cards()).toHaveLength(PUBLIC_PRODUCTS_SNAPSHOT.length);
    }
  });

  it("يدعم دمج البحث والفئة ثم يعيد كل الحالة عبر مسح الكل من الكتالوج المضمّن", async () => {
    renderCatalog();
    await waitFor(() => expect(cards()).toHaveLength(initialVisibleCount));

    const target = PUBLIC_PRODUCTS_SNAPSHOT[0];
    fireEvent.click(screen.getByRole("button", { name: new RegExp(displayCategoryName(target.category)) }));
    const filtered = cards().map(card => card.getAttribute("data-product-id"));
    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every(id =>
      PUBLIC_PRODUCTS_SNAPSHOT.find(product => product.id === id)?.category === target.category
    )).toBe(true);

    fireEvent.change(screen.getByTestId("product-search"), { target: { value: target.name } });
    await waitFor(() => expect(screen.getByText(target.name)).toBeTruthy());

    fireEvent.click(screen.getByRole("button", { name: "مسح الكل" }));
    await waitFor(() => expect(cards()).toHaveLength(initialVisibleCount));
    expect((screen.getByTestId("product-search") as HTMLInputElement).value).toBe("");
    expect(window.location.search).toBe("");
    expect(catalogNetworkCalls()).toEqual([]);
  });

  it("يعزل كتالوج POP UP دون إظهار الأصناف القديمة", async () => {
    renderCatalog("popup");
    await waitFor(() => expect(screen.queryByTestId("product-card")).toBeNull());
    expect(POPUP_PRODUCTS_SNAPSHOT).toHaveLength(0);
    expect(screen.getByRole("heading", { name: "كتالوج POP UP" })).toBeTruthy();
    expect(catalogNetworkCalls()).toEqual([]);
  });

  it("يمسح search وsort من الحالة والرابط معًا", async () => {
    const target = PUBLIC_PRODUCTS_SNAPSHOT[0];
    window.history.replaceState({}, "", `/products?search=${encodeURIComponent(target.name)}&sort=name-desc`);
    renderCatalog();
    await waitFor(() => expect(cards()).toHaveLength(1));

    expect((screen.getByTestId("product-search") as HTMLInputElement).value).toBe(target.name);
    fireEvent.click(screen.getByRole("button", { name: "مسح الكل" }));

    await waitFor(() => expect(cards()).toHaveLength(initialVisibleCount));
    expect((screen.getByTestId("product-search") as HTMLInputElement).value).toBe("");
    expect(window.location.search).toBe("");
  });

  it("يربط فتح المنتج بـback وforward بدل ترك Dialog عالقًا على حالة قديمة", async () => {
    const target = PUBLIC_PRODUCTS_SNAPSHOT[0];
    renderCatalog();
    await waitFor(() => expect(cards()).toHaveLength(initialVisibleCount));

    const detailsLink = within(cards()[0]).getByRole("link", { name: "التفاصيل" });
    expect(detailsLink.getAttribute("href")).toBe(`/products/p/${encodeURIComponent(newestProducts[0].id)}`);
    fireEvent.click(detailsLink);
    await waitFor(() => expect(screen.getByTestId("product-details")).toBeTruthy());
    expect(window.location.pathname).toBe(`/products/p/${encodeURIComponent(newestProducts[0].id)}`);

    window.history.replaceState({}, "", "/products");
    fireEvent.popState(window);
    await waitFor(() => expect(screen.queryByTestId("product-details")).toBeNull());

    window.history.replaceState({}, "", `/products?product=${encodeURIComponent(target.id)}`);
    fireEvent.popState(window);
    await waitFor(() => expect(screen.getByTestId("product-details")).toBeTruthy());
  });
});
