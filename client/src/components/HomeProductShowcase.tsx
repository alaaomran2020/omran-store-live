import { lazy, Suspense, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { homeProductMedia } from "@/lib/homeProductMedia";
import { ProductCard } from "@/components/ProductCard";
const ProductDetailsDialog = lazy(() =>
  import("@/components/ProductDetailsDialog").then(module => ({
    default: module.ProductDetailsDialog,
  }))
);
import { filterProductsByCatalog } from "@/lib/productCatalog";
import {
  getInitialProductsSnapshot,
  type Product,
} from "@/lib/productsClient";
import { findSimilarProducts } from "@/lib/similarProducts";

export default function HomeProductShowcase() {
  const [openProduct, setOpenProduct] = useState<Product | null>(null);
  const catalogProducts = useMemo(
    () => filterProductsByCatalog(getInitialProductsSnapshot().products, "toys"),
    []
  );
  // Recently appended approved toys (including Ramadan lanterns) appear first.
  // Use the media declared by each catalog product; do not invent promo images.
  const products = useMemo(
    () =>
      [...catalogProducts].sort((a, b) => b.rowIndex - a.rowIndex).slice(0, 8),
    [catalogProducts]
  );
  const related = useMemo(
    () =>
      openProduct ? findSimilarProducts(catalogProducts, openProduct) : [],
    [openProduct, catalogProducts]
  );

  return (
    <section
      id="featured-products"
      className="scroll-mt-28 border-b border-brand-border bg-brand-cream py-8 sm:py-11"
      aria-labelledby="featured-products-title"
    >
      <div className="container">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-xs font-black text-brand-blue sm:text-sm">
              وصل جديد
            </p>
            <h2
              id="featured-products-title"
              className="font-hand-ar mt-1 text-3xl font-bold text-brand-navy sm:text-4xl"
            >
              أحدث منتجاتنا
            </h2>
          </div>
          <a
            href="/products#feed"
            className="hidden min-h-11 items-center gap-2 rounded-xl bg-white px-3 text-sm font-black text-brand-navy shadow-sm ring-1 ring-brand-border transition hover:bg-brand-sky sm:inline-flex"
          >
            عرض كل المنتجات <ArrowLeft size={16} aria-hidden="true" />
          </a>
        </div>

        {products.length > 0 ? (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-6 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                homeMedia={homeProductMedia[product.id]}
                priority={index === 0}
                onOpenDetails={setOpenProduct}
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-[1.6rem] border border-brand-border bg-white p-6 text-center sm:p-8">
            <p className="text-lg font-black text-brand-navy">
              مفيش منتجات متاحة للعرض حاليًا.
            </p>
            <p className="mx-auto mt-2 max-w-lg text-sm font-semibold leading-7 text-brand-muted">
              ادخل على صفحة المنتجات أو ارجع تاني بعد تحديث الكتالوج.
            </p>
          </div>
        )}

        <a
          href="/products#feed"
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-brand-blue/20 bg-white px-4 py-2 text-sm font-black text-brand-blue focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-blue/25 sm:hidden"
        >
          عرض كل المنتجات <ArrowLeft size={16} aria-hidden="true" />
        </a>
      </div>

      {openProduct && (
        <Suspense
          fallback={
            <div
              role="status"
              className="fixed inset-x-4 bottom-4 z-50 flex items-center justify-between gap-3 rounded-xl border border-brand-border bg-white p-4 text-brand-navy shadow-lg"
            >
              جاري تحميل تفاصيل المنتج…
              <button
                type="button"
                onClick={() => setOpenProduct(null)}
                className="min-h-11 rounded-lg border border-brand-border px-4"
              >
                إلغاء
              </button>
            </div>
          }
        >
          <ProductDetailsDialog
            product={openProduct}
            relatedProducts={related}
            onSelectProduct={setOpenProduct}
            onClose={() => setOpenProduct(null)}
          />
        </Suspense>
      )}
    </section>
  );
}
