// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import HomeProductShowcase from "./HomeProductShowcase";
import { getInitialProductsSnapshot } from "@/lib/productsClient";
import { productImageCandidates } from "./ProductImage";

function renderShowcase() {
  return render(<HomeProductShowcase />);
}

beforeEach(() => {
  window.history.replaceState({}, "", "/");
  vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("catalog must remain local"))));
  vi.stubEnv("VITE_WHATSAPP_NUMBER", "201000000000");
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("Ramadan lanterns homepage catalog", () => {
  it("shows only approved lantern-category products, latest first", () => {
    renderShowcase();
    const expected = getInitialProductsSnapshot().products
      .filter(product => product.category.trim() === "فوانيس رمضان")
      .sort((a, b) => b.rowIndex - a.rowIndex)
      .slice(0, 8);
    const cards = screen.getAllByTestId("product-card");
    expect(cards.map(card => card.dataset.productId)).toEqual(expected.map(product => product.id));
    expect(screen.getByRole("heading", { name: "فوانيس رمضان" })).toBeTruthy();
    expect(document.querySelector('[data-home-product-category="فوانيس رمضان"]')).toBeTruthy();
    const image = within(cards[0]).getByRole("img", { name: expected[0].name });
    expect(image.getAttribute("src")).toBe(productImageCandidates(expected[0])[0]);
    expect(image.getAttribute("loading")).toBe("eager");
    expect(fetch).not.toHaveBeenCalled();
  });

  it("loads details and keeps direct WhatsApp inquiry working for lanterns", async () => {
    renderShowcase();
    const first = screen.getAllByTestId("product-card")[0];
    const whatsapp = within(first).getByRole("link", { name: "أكّد السعر والكمية عبر واتساب" }) as HTMLAnchorElement;
    expect(whatsapp.href).toContain("https://wa.me/201000000000");
    const details = within(first).getByRole("link", { name: /التفاصيل/ });
    details.focus();
    fireEvent.click(details);
    const dialog = await screen.findByRole("dialog", {}, { timeout: 5000 });
    expect(within(dialog).getByRole("button", { name: "إغلاق" })).toBeTruthy();
    fireEvent.click(within(dialog).getByRole("button", { name: "إغلاق" }));
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
