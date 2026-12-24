import { lazy, Suspense, useMemo, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
const ProductDetailsDialog = lazy(() =>
  import("@/components/ProductDetailsDialog").then(module => ({
    default: module.ProductDetailsDialog,
  }))
);
import {
  getInitialProductsSnapshot,
  type Product,
} from "@/lib/productsClient";
import { findSimilarProducts } from "@/lib/similarProducts";

const LANTERN_CATEGORY = "فوانيس رمضان";
const LANTERN_CATEGORY_URL = `/products?category=${encodeURIComponent(LANTERN_CATEGORY)}#feed`;

export default function HomeProductShowcase() {
  const [openProduct, setOpenProduct] = useState<Product | null>(null);
  const lanternProducts = useMemo(
    () => getInitialProductsSnapshot().products.filter(product => product.category.trim() === LANTERN_CATEGORY),
    []
  );
  const products = useMemo(
    () => [...lanternProducts].sort((a, b) => b.rowIndex - a.rowIndex).slice(0, 8),
    [lanternProducts]
  );
  const related = useMemo(
    () => openProduct ? findSimilarProducts(lanternProducts, openProduct) : [],
    [openProduct, lanternProducts]
  );

  return (
    <section
      id="featured-products"
      data-home-product-category="فوانيس رمضان"
      className="scroll-mt-28 border-b border-brand-border bg-brand-cream py-8 sm:py-11"
      aria-labelledby="featured-products-title"
    >
      <div className="container">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="inline-flex items-center gap-2 text-xs font-extrabold tracking-wide text-brand-blue sm:text-sm"><span aria-hidden="true" className="h-px w-6 bg-brand-blue/50" />تشكيلة رمضان 2027</p>
            <h2
              id="featured-products-title"
              className="font-hand-ar mt-1.5 text-[1.7rem] font-extrabold leading-tight text-brand-navy sm:text-4xl"
            >
              فوانيس رمضان
            </h2>
          </div>
          <a
            href={LANTERN_CATEGORY_URL}
            className="hidden min-h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-extrabold text-brand-navy shadow-sm ring-1 ring-brand-border transition hover:bg-brand-sky hover:ring-brand-blue/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-blue/25 sm:inline-flex"
          >
            عرض كل الفوانيس <ArrowLeft size={16} aria-hidden="true" />
          </a>
        </div>

        {products.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={index === 0}
                onOpenDetails={setOpenProduct}
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-[1.6rem] border border-brand-border bg-white p-6 text-center sm:p-8">
            <p className="text-lg font-black text-brand-navy">
              فوانيس رمضان هتظهر هنا بمجرد تفعيل المنتجات المعتمدة.
            </p>
          </div>
        )}

        <a href="/products#feed" className="sr-only">الكتالوج العام للمنتجات</a>
        <a
          href={LANTERN_CATEGORY_URL}
          className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-brand-blue/20 bg-white px-4 py-2 text-sm font-black text-brand-blue focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-blue/25 sm:hidden"
        >
          عرض كل الفوانيس <ArrowLeft size={16} aria-hidden="true" />
        </a>
      </div>

      {openProduct && (
        <Suspense
          fallback={
            <div
              role="status"
              className="fixed inset-x-4 bottom-4 z-50 flex items-center justify-between gap-3 rounded-xl border border-brand-border bg-white p-4 text-brand-navy shadow-lg"
            >
              جاري تحميل تفاصيل الفانوس…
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
