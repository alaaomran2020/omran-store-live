# SEO Structured Data — WhatsApp-Assisted Ordering

Omran Toys & Gifts confirms the final price, actually available quantity and
order details with the customer over WhatsApp before completing an order.
Structured data must mirror that model and must never turn the storefront
into an automatic e-commerce checkout with invented prices or stock.

## Rules

- Never invent or assume prices or available quantities.
- No `Offer` schema while the final price is unconfirmed, and no `price`,
  `priceCurrency` or `priceSpecification` in public structured data.
- No `availability`, `InStock`, `OutOfStock` or `PreOrder` claim without a
  trusted, current source. Catalog availability state alone is not that
  source for Google-facing markup.
- `Product` schema may carry real catalog data only: name, description,
  image, category, brand (when present in the source) and SKU.
- Category `ItemList` must mirror exactly the published products visible on
  that category page: position, name and canonical product URL only.
- The call to action is explicit everywhere it matters: contact the store
  on WhatsApp to confirm the final price and available quantity and to
  complete the order.
- Preserve current product URLs, canonicals, robots policy and user
  experience. Any future price/stock markup needs a trusted updated source
  and explicit owner approval first.

## Enforcement

- `client/src/components/SeoMetadata.tsx` (runtime) and
  `scripts/static-seo-shell.mjs` (first-response HTML) emit Product and
  category ItemList markup under the rules above.
- `scripts/verify-static-assets.mjs` fails the build if a product shell
  contains Offer/offers/price/currency/availability/rating markup.
- Tests: `SeoMetadata.test.tsx`, `static-seo-shell.test.js`,
  `content-pages.test.ts`.
