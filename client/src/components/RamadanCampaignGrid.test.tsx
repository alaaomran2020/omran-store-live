// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import RamadanCampaignGrid from "./RamadanCampaignGrid";

afterEach(cleanup);

describe("حملة رمضان 2027", () => {
  it("تعرض خمس وجهات محلية دون تغيير بيانات المنتجات", () => {
    const { container } = render(<RamadanCampaignGrid />);
    expect(screen.getByRole("heading", { name: "كل ركن في رمضان له فرحته" })).toBeTruthy();
    const links = screen.getAllByRole("link");
    expect(links).toHaveLength(5);
    expect(links.map(link => link.getAttribute("href"))).toEqual([
      "/products?category=%D9%81%D9%88%D8%A7%D9%86%D9%8A%D8%B3%20%D8%B1%D9%85%D8%B6%D8%A7%D9%86#feed",
      "/products#feed",
      "/products?search=%D9%87%D8%AF%D8%A7%D9%8A%D8%A7%20%D8%B1%D9%85%D8%B6%D8%A7%D9%86#feed",
      "/products?category=ramadan-lanterns#feed",
      "/products#feed",
    ]);
    expect(container.querySelectorAll("img")).toHaveLength(5);
    expect(Array.from(container.querySelectorAll("img")).every(img => img.getAttribute("src")?.startsWith("/"))).toBe(true);
  });
});
