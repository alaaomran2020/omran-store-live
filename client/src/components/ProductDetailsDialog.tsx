import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Product } from "@/lib/productsClient";
import { ProductMediaGallery } from "@/components/ProductMediaGallery";
import { ProductImage } from "@/components/ProductImage";
import { ProductSpecifications } from "@/components/ProductSpecifications";
import { ContactTrustStrip } from "@/components/ContactTrustStrip";
import { ProductContentSections } from "@/components/ProductContentSections";
import { getProductContent } from "@shared/productContent";
import { CatalogBreadcrumbs } from "@/components/CatalogBreadcrumbs";
import { buildWhatsAppUrl } from "@/lib/productFormat";
import { productPagePath } from "@shared/productPaths";
import { setProductDialogOpen } from "@/lib/overlayState";
import { productColorHex } from "@/lib/productColors";
import { nonColorProductOptions, productColors } from "@/lib/productOptions";
import { trackWhatsAppInquiry } from "@/lib/analytics";
import { Check, MessageCircle, X } from "lucide-react";
import { WishlistButton } from "@/components/WishlistButton";
import { displayCategoryName } from "@shared/taxonomy";
import { isPopUpProduct } from "@/lib/productCatalog";
import { productCardTrigger, restoreFocusTo } from "@/lib/a11y";
import { useFocusTrap } from "@/hooks/useFocusTrap";

const AVAILABILITY_LABELS: Record<Product["availability"], string> = {
  available: "متاح للاستفسار",
  unavailable: "غير متاح حاليًا",
  preorder: "متاح بالطلب",
  unknown: "تأكد من التوفر عبر واتساب",
};

export function ProductDetailsDialog({
  product,
  relatedProducts = [],
  onSelectProduct,
  onClose,
}: {
  product: Product | null;
  relatedProducts?: Product[];
  onSelectProduct?: (product: Product) => void;
  onClose: () => void;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const colorGroupId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const lastProductIdRef = useRef<string | null>(null);
  const colors = useMemo(() => (product ? productColors(product) : []), [product]);
  const extraOptions = useMemo(() => (product ? nonColorProductOptions(product) : []), [product]);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});

  useEffect(() => {
    setSelectedColor(colors[0] ?? null);
    setSelectedOptions(
      Object.fromEntries(extraOptions.map(group => [group.name, group.values[0] ?? ""]).filter(([, value]) => Boolean(value)))
    );
  }, [product?.id, colors, extraOptions]);

  const isOpen = Boolean(product);

  // شريط الاستفسار العائم يختفي أثناء فتح النافذة حتى لا يغطي أزرارها على الموبايل.
  useEffect(() => {
    setProductDialogOpen(isOpen);
    return () => setProductDialogOpen(false);
  }, [isOpen]);

  useEffect(() => {
    if (product) lastProductIdRef.current = product.id;
  }, [product?.id]);

  /* Escape and Tab are owned by the modal stack so a nested lightbox closes first. */
  useFocusTrap(dialogRef, isOpen, onClose);

  useEffect(() => {
    if (!isOpen) return;
    previouslyFocusedRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const focusFrame = window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    return () => {
      window.cancelAnimationFrame(focusFrame);
      document.body.style.overflow = previousOverflow;
      /* Back/Forward or a re-filtered list can remove the original trigger, so fall
         back to the matching product card and finally to the main landmark. */
      restoreFocusTo(previouslyFocusedRef.current, productCardTrigger(lastProductIdRef.current));
      previouslyFocusedRef.current = null;
    };
  }, [isOpen]);

  if (!product) return null;
  const waUrl = buildWhatsAppUrl(product, {
    selectedColor,
    selectedOptions,
    // الرابط الثابت المقروء للمنتج، لا عنوان الصفحة الحالي ولا المعرّف الداخلي.
    pageUrl: typeof window === "undefined"
      ? undefined
      : `${window.location.origin}${productPagePath(product, window.location.pathname.startsWith("/popup") ? "popup" : "toys")}`,
  });

  const handleWhatsAppClick = () => {
    try {
      trackWhatsAppInquiry(product, "product_details");
    } catch {
      // Analytics failure must never block WhatsApp conversion.
    }
  };

  const selectionSummary = [
    selectedColor ? `اللون: ${selectedColor}` : null,
    ...Object.entries(selectedOptions).map(([name, value]) => (value ? `${name}: ${value}` : null)),
  ].filter(Boolean);

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      dir="rtl"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={product.description ? descriptionId : undefined}
      data-testid="product-details"
      className="fixed inset-0 z-50 flex items-end justify-center bg-brand-navy/65 p-0 outline-none backdrop-blur-[2px] sm:items-center sm:p-6"
      onClick={onClose}
    >
      <div
        className="flex h-[94dvh] max-h-[94dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-[1.5rem] bg-brand-surface shadow-2xl sm:h-auto sm:max-h-[92vh] sm:rounded-2xl"
        onClick={e => e.stopPropagation()}
      >
        <div className="mx-auto mt-2 h-1.5 w-12 shrink-0 rounded-full bg-brand-border sm:hidden" aria-hidden="true" />

        <div className="z-10 flex shrink-0 items-center justify-between gap-3 border-b border-brand-border bg-brand-surface/95 px-3 py-2.5 backdrop-blur sm:gap-4 sm:px-5 sm:py-4">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold text-brand-blue sm:text-sm">تفاصيل المنتج</p>
            <h2 id={titleId} className="mt-0.5 line-clamp-2 break-words text-sm font-extrabold leading-5 text-brand-navy sm:hidden">{product.name}</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-brand-border bg-white text-brand-muted transition active:scale-95 hover:border-brand-blue hover:bg-brand-sky hover:text-brand-blue focus-visible:ring-4 focus-visible:ring-brand-blue"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div data-testid="product-details-scroll" className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3 p-3 pb-4 sm:gap-6 sm:p-7 sm:pb-7 md:grid-cols-2">
            <CatalogBreadcrumbs
              catalog={isPopUpProduct(product) ? "popup" : "toys"}
              category={product.category ? displayCategoryName(product.category) : undefined}
              productName={product.name}
              className="hidden sm:block md:col-span-2"
            />
            <ProductMediaGallery product={product} />

            <div className="flex min-w-0 flex-col gap-3.5 sm:gap-4">
              {product.category && (
                <span className="inline-flex w-fit max-w-full break-words rounded-full bg-brand-sky px-3 py-1.5 text-xs font-extrabold text-brand-navy">
                  {displayCategoryName(product.category)}
                </span>
              )}
              <h2 className="hidden text-2xl font-extrabold leading-9 text-brand-ink sm:block sm:text-3xl">
                {product.name}
              </h2>
              <dl className="grid grid-cols-2 gap-2 rounded-2xl border border-brand-border bg-white p-3 sm:p-4">
                <div className="min-w-0">
                  <dt className="text-[11px] font-bold text-brand-muted">التوفر</dt>
                  <dd className={`mt-1 text-xs font-extrabold ${product.availability === "unavailable" ? "text-brand-red" : "text-brand-navy"}`}>
                    {AVAILABILITY_LABELS[product.availability]}
                  </dd>
                </div>
                {product.brand && (
                  <div className="min-w-0">
                    <dt className="text-[11px] font-bold text-brand-muted">الماركة</dt>
                    <dd className="mt-1 truncate text-xs font-extrabold text-brand-navy">{product.brand}</dd>
                  </div>
                )}
                {(product.ageMin !== null || product.ageMax !== null) && (
                  <div className="min-w-0">
                    <dt className="text-[11px] font-bold text-brand-muted">العمر المناسب</dt>
                    <dd className="mt-1 text-xs font-extrabold text-brand-navy">
                      {product.ageMin !== null && product.ageMax !== null
                        ? `${product.ageMin}–${product.ageMax} سنة`
                        : product.ageMin !== null
                          ? `من ${product.ageMin} سنة`
                          : `حتى ${product.ageMax} سنة`}
                    </dd>
                  </div>
                )}
              </dl>
              {!isPopUpProduct(product) && <p className="text-xs font-bold leading-6 text-brand-muted">الاستفسار متاح جملة وقطاعي · أقل كمية لطلب الجملة حسب الصنف، اسألنا على واتساب.</p>}
              <ContactTrustStrip tone="muted" className="mt-3" whatsappText={`مرحبًا، أريد الاستفسار عن ${product.name} من شركة عمران التجارية.`} />

              {colors.length > 0 && (
                <div role="group" aria-labelledby={colorGroupId} className="rounded-2xl border border-brand-border bg-white p-3.5 sm:p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <p id={colorGroupId} className="text-sm font-extrabold text-brand-navy">اختار اللون</p>
                      <p className="mt-0.5 text-xs font-bold text-brand-muted">اللون المختار هيظهر تلقائيًا في رسالة واتساب</p>
                    </div>
                    {selectedColor && (
                      <span className="rounded-full bg-brand-sky px-2.5 py-1 text-xs font-extrabold text-brand-navy">
                        {selectedColor}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3" role="list" aria-label={`ألوان ${product.name}`}>
                    {colors.map(color => {
                      const active = selectedColor === color;
                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setSelectedColor(color)}
                          aria-pressed={active}
                          className={`flex min-h-11 items-center gap-2 rounded-xl border px-2.5 py-2 text-right text-xs font-extrabold transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-blue ${
                            active
                              ? "border-brand-blue bg-brand-sky text-brand-navy ring-2 ring-brand-blue/10"
                              : "border-brand-border bg-white text-brand-muted hover:border-brand-blue/50"
                          }`}
                        >
                          <span
                            className="h-6 w-6 shrink-0 rounded-full border-2 border-white shadow-sm ring-1 ring-black/10"
                            style={{ backgroundColor: productColorHex(color) }}
                            aria-hidden="true"
                          />
                          <span className="min-w-0 flex-1 truncate">{color}</span>
                          {active && <Check size={15} className="shrink-0 text-brand-blue" aria-hidden="true" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {extraOptions.map((group, groupIndex) => {
                /* Group names can contain spaces, which aria-labelledby would split,
                   so the id is derived from the stable index instead. */
                const groupTitleId = `${titleId}-option-${groupIndex}`;
                return (
                  <div key={group.name} role="group" aria-labelledby={groupTitleId} className="rounded-2xl border border-brand-border bg-white p-3.5 sm:p-4">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <p id={groupTitleId} className="text-sm font-extrabold text-brand-navy">اختار {group.name}</p>
                      {selectedOptions[group.name] && (
                        <span className="rounded-full bg-brand-sky px-2.5 py-1 text-xs font-extrabold text-brand-navy">
                          {selectedOptions[group.name]}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {group.values.map(value => {
                        const active = selectedOptions[group.name] === value;
                        return (
                          <button
                            key={value}
                            type="button"
                            onClick={() => setSelectedOptions(current => ({ ...current, [group.name]: value }))}
                            aria-pressed={active}
                            className={`min-h-11 rounded-xl border px-3 py-2 text-xs font-extrabold transition active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-blue ${
                              active
                                ? "border-brand-blue bg-brand-sky text-brand-navy ring-2 ring-brand-blue/10"
                                : "border-brand-border bg-white text-brand-muted hover:border-brand-blue/50"
                            }`}
                          >
                            {value}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {(() => {
                const content = getProductContent(product.id);
                if (!content) {
                  return product.description ? (
                    <div>
                      <p className="mb-1 text-sm font-extrabold text-brand-navy">عن المنتج</p>
                      <p id={descriptionId} className="text-sm leading-7 text-brand-muted sm:leading-8">{product.description}</p>
                    </div>
                  ) : null;
                }
                return (
                  <div id={descriptionId}>
                    <ProductContentSections productId={product.id} />
                  </div>
                );
              })()}

              {product.tags.length > 0 && (
                <div aria-label="وسوم المنتج">
                  <p className="mb-2 text-sm font-extrabold text-brand-navy">مميزات وتصنيفات</p>
                  <ul className="flex flex-wrap gap-2">
                    {product.tags.map(tag => (
                      <li key={tag} className="rounded-full border border-brand-border bg-white px-3 py-1.5 text-xs font-bold text-brand-muted">
                        {tag}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <ProductSpecifications product={product} />

              {relatedProducts.length > 0 && onSelectProduct && (
                <section aria-labelledby="related-products-title" className="border-t border-brand-border pt-4">
                  <h3 id="related-products-title" className="text-sm font-extrabold text-brand-navy">منتجات مشابهة</h3>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {relatedProducts.slice(0, 3).map(item => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectProduct(item)}
                        className="min-w-0 overflow-hidden rounded-xl border border-brand-border bg-white text-right transition hover:border-brand-blue hover:shadow-sm focus-visible:ring-4 focus-visible:ring-brand-blue"
                        aria-label={`عرض تفاصيل ${item.name}`}
                      >
                        <span className="block aspect-square overflow-hidden bg-brand-cream">
                          <ProductImage product={item} className="h-full w-full object-contain" sizesHint="120px" />
                        </span>
                        <span className="block px-2 py-2">
                          <span className="line-clamp-2 block min-h-8 text-[11px] font-extrabold leading-4 text-brand-ink">{item.name}</span>
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              <div className="rounded-2xl bg-brand-sky p-3.5 text-sm leading-7 text-brand-navy sm:p-4">
                {selectionSummary.length > 0
                  ? <>اختياراتك: <strong>{selectionSummary.join(" · ")}</strong>. ابعتها مباشرة على واتساب لمعرفة السعر والتوفر والتفاصيل.</>
                  : "ابعت استفسار مباشر على واتساب لمعرفة السعر والتوفر والتفاصيل."}
              </div>

              <div className="mt-auto hidden flex-col gap-2 pt-2 sm:flex">
                {waUrl ? (
                  <div className="grid grid-cols-[1fr_auto] gap-2">
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={handleWhatsAppClick}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-whatsapp px-5 py-3 text-sm font-bold text-white transition hover:bg-whatsapp-hover focus-visible:ring-4 focus-visible:ring-whatsapp-hover"
                    >
                      <MessageCircle size={18} aria-hidden="true" />
                      اسأل عن السعر والتوفر
                    </a>
                    <WishlistButton productId={product.id} productName={product.name} />
                  </div>
                ) : (
                  <>
                    <p className="rounded-xl border border-brand-border bg-brand-cream px-4 py-3 text-sm font-bold text-brand-muted">
                      للاستفسار عن هذا المنتج تواصل معنا عبر صفحاتنا الرسمية.
                    </p>
                    <WishlistButton productId={product.id} productName={product.name} />
                  </>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-11 items-center justify-center rounded-xl border border-brand-border px-5 py-2.5 text-sm font-bold text-brand-blue transition hover:border-brand-blue hover:bg-brand-sky focus-visible:ring-4 focus-visible:ring-brand-blue"
                >
                  متابعة التصفح
                </button>
              </div>
            </div>
          </div>
        </div>

        <div data-testid="product-mobile-actions" className="z-20 grid shrink-0 grid-cols-[minmax(0,1fr)_auto] gap-2 border-t border-brand-border bg-white/96 px-3 py-2 pb-[max(.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:hidden">
          {waUrl ? (
            <>
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              onClick={handleWhatsAppClick}
              className="inline-flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-xl bg-whatsapp px-3 py-2 text-center text-xs font-extrabold leading-5 text-white shadow-lg transition active:scale-[0.99] focus-visible:ring-4 focus-visible:ring-whatsapp-hover"
            >
              <MessageCircle size={17} aria-hidden="true" />
              اسأل عن السعر والتوفر
            </a>
            <WishlistButton productId={product.id} productName={product.name} className="min-h-12 whitespace-nowrap px-2.5 py-2 text-xs" />
            </>
          ) : (
            <>
            <button
              type="button"
              onClick={onClose}
              className="min-h-12 rounded-xl border border-brand-border bg-white px-3 py-3 text-xs font-bold text-brand-blue"
            >
              متابعة التصفح
            </button>
            <WishlistButton productId={product.id} productName={product.name} className="min-h-12 whitespace-nowrap px-2.5 py-2 text-xs" />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
