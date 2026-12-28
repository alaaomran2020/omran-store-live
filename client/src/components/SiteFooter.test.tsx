// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import SiteFooter, { FOOTER_NAVIGATION } from "./SiteFooter";

afterEach(() => cleanup());

describe("SiteFooter", () => {
  it("يعرض روابط الأقسام المفعلة حاليًا", () => {
    expect(FOOTER_NAVIGATION).toEqual([
      { label: "الرئيسية", href: "/" },
      { label: "لعب الأطفال", href: "/products" },
      { label: "أدلة الاختيار", href: "/guides" },
      { label: "مزايا وعروض", href: "/rewards" },
    ]);
  });

  it("يُخرج POP UP من تنقل الفوتر بينما القسم بلا منتجات منشورة (المسار يظل متاحًا)", () => {
    render(<SiteFooter />);
    expect(screen.queryByRole("link", { name: "POP UP" })).toBeNull();
    expect(FOOTER_NAVIGATION.map(link => link.href as string)).not.toContain("/popup");
  });

  it("رابط فيسبوك في الفوتر يشير للصفحة الرسمية العاملة لا للمعرّف الميت", () => {
    render(<SiteFooter />);
    const facebook = screen.getByRole("link", { name: /Facebook/ });
    expect(facebook.getAttribute("href")).toBe("https://www.facebook.com/1184688341391558");
    const footerHtml = screen.getByRole("contentinfo").innerHTML;
    expect(footerHtml).not.toContain("61590544803396");
  });

  it("روابط الحسابات الرسمية تشير إلى @omran_for_toys_gifts لا الحساب المهجور", () => {
    render(<SiteFooter />);
    const instagram = screen.getByRole("link", { name: /Instagram/ });
    expect(instagram.getAttribute("href")).toBe("https://www.instagram.com/omran_for_toys_gifts/");
    const footerHtml = screen.getByRole("contentinfo").innerHTML;
    expect(footerHtml).not.toContain("instagram.com/omrantoys.store");
  });

  it("يعرض السنة الحالية واسم شركة عمران التجارية", () => {
    render(<SiteFooter />);
    expect(screen.getByText(new RegExp(`© ${new Date().getFullYear()} شركة عمران التجارية`))).toBeTruthy();
    expect(screen.getAllByText("شركة عمران التجارية").length).toBeGreaterThan(0);
  });

  it("يعرض فرع السيد البدوي الوحيد وأرقام التواصل المعتمدة", () => {
    render(<SiteFooter />);
    const footerText = screen.getByRole("contentinfo").textContent ?? "";
    expect(footerText).toContain("فرع السيد البدوي");
    expect(footerText).not.toContain("فرع الاستاد");
    expect(footerText).not.toContain("سي السيد");
    expect(screen.getByRole("link", { name: /01555570269/ }).getAttribute("href")).toBe("tel:+201555570269");
    expect(screen.getByRole("link", { name: /0403336336/ }).getAttribute("href")).toBe("tel:+20403336336");
  });

  it("يربط صفحات السياسات من الفوتر بعد إنشائها فعليًا", () => {
    render(<SiteFooter />);
    const expected: Array<[string, string]> = [
      ["من نحن", "/about"],
      ["تواصل معنا", "/contact"],
      ["الشحن والتوصيل", "/shipping"],
      ["الاستبدال والاسترجاع", "/returns"],
      ["سياسة الخصوصية", "/privacy"],
      ["الشروط والأحكام", "/terms"],
    ];
    for (const [label, href] of expected) {
      expect(screen.getByRole("link", { name: label }).getAttribute("href"), label).toBe(href);
    }
  });
});
