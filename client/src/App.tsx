import { lazy, Suspense } from "react";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import SkipLink from "./components/SkipLink";
import InquiryBasket from "./components/InquiryBasket";
import Storefront from "@/pages/Storefront";
const ProductsPage = lazy(async () => {
  const [page, provider] = await Promise.all([
    import("@/pages/ProductsPage"),
    import("@/contexts/routeQueryClient"),
  ]);
  return { default: provider.withQueryClient(page.default) };
});

const AdminAccess = lazy(async () => {
  const [page, provider] = await Promise.all([
    import("@/admin/AdminAccess"),
    import("@/contexts/routeQueryClient"),
  ]);
  return { default: provider.withQueryClient(page.default) };
});
const AccountApp = lazy(async () => {
  const [page, provider] = await Promise.all([
    import("@/account/AccountApp"),
    import("@/contexts/routeQueryClient"),
  ]);
  return { default: provider.withQueryClient(page.default) };
});
const NotFound = lazy(() => import("@/pages/NotFound"));
const PopUp = lazy(async () => {
  // صفحة POP UP بتعيد استخدام صفحة المنتجات اللي بتقرأ بـreact-query، فلازم
  // نفس الـQueryClientProvider. من غيره الصفحة كانت بترمي
  // "No QueryClient set" ويروح للـErrorBoundary («حصل تحديث للمتجر»).
  const [page, provider] = await Promise.all([
    import("@/pages/PopUp"),
    import("@/contexts/routeQueryClient"),
  ]);
  return { default: provider.withQueryClient(page.default) };
});
const PopupVideos = lazy(() => import("@/pages/PopupVideos"));
const Rewards = lazy(() => import("@/pages/Rewards"));
const VipProgram = lazy(() => import("@/pages/VipProgram"));
const VipPrivacy = lazy(() => import("@/pages/VipPrivacy"));
const VipQrTest = lazy(() => import("@/pages/VipQrTest"));
const VipStaffRegistration = lazy(() => import("@/pages/VipStaffRegistration"));
const VipTerms = lazy(() => import("@/pages/VipTerms"));
const StoreInfoPage = lazy(() => import("@/pages/StoreInfoPage"));
const CategoryPage = lazy(() => import("@/pages/CategoryPage"));
const GuidesIndexPage = lazy(() => import("@/pages/GuidesPage").then(m => ({ default: m.GuidesIndexPage })));
const GuideDetailPage = lazy(() => import("@/pages/GuidesPage").then(m => ({ default: m.GuideDetailPage })));

/**
 * كل مسارات الإدارة تُركّب AdminAccess نفسه (بوابة Cloudflare Access على
 * الحافة) ثم يتولى الراوتر المتداخل في admin/AdminApp.tsx توزيع الصفحات.
 * المسارات القديمة (product-intake/vip-operations) ومسارات النسخة المبسطة
 * السابقة (reviews/search/leads/vip/staff/activity/diagnostics) محفوظة هنا؛
 * غير المعروف منها يحوّله الراوتر المتداخل إلى لوحة التحكم.
 */
const ADMIN_PATHS = [
  "/admin/dashboard",
  "/admin/products",
  "/admin/products/:id",
  "/admin/categories",
  "/admin/inventory",
  "/admin/content",
  "/admin/whatsapp",
  "/admin/quality",
  "/admin/reports",
  "/admin/customers",
  "/admin/users",
  "/admin/audit-log",
  "/admin/settings",
  "/admin/product-intake",
  "/admin/vip-operations",
  // مسارات محفوظة من نسخة اللوحة السابقة (تُعاد توجيهها داخل AdminApp).
  "/admin/reviews",
  "/admin/search",
  "/admin/leads",
  "/admin/vip",
  "/admin/staff",
  "/admin/activity",
  "/admin/diagnostics",
];

const ACCOUNT_PATHS = [
  "/account",
  "/account/login",
  "/account/profile",
  "/account/addresses",
  "/account/wishlist",
  "/account/vip",
  "/account/settings",
];

/** الصفحات التعريفية والسياسات — كلها من نفس مصدر المحتوى المشترك. */
const SITE_PAGE_ROUTES = ["/about", "/contact", "/shipping", "/returns", "/privacy", "/terms"] as const;

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Storefront} />
      <Route path={"/products"} component={ProductsPage} />
      <Route path={"/products/p/:productId"} component={ProductsPage} />
      <Route path={"/popup/p/:productId"} component={PopUp} />
      <Route path={"/popup/videos"} component={PopupVideos} />
      <Route path={"/popup"} component={PopUp} />
      <Route path={"/rewards"} component={Rewards} />
      {SITE_PAGE_ROUTES.map(path => (
        <Route key={path} path={path}>{() => <StoreInfoPage path={path} />}</Route>
      ))}
      <Route path={"/categories/:slug"}>{(params: { slug: string }) => <CategoryPage slug={params.slug} />}</Route>
      <Route path={"/guides"} component={GuidesIndexPage} />
      <Route path={"/guides/:slug"}>{(params: { slug: string }) => <GuideDetailPage slug={params.slug} />}</Route>
      <Route path={"/vip"} component={VipProgram} />
      <Route path={"/vip/terms"} component={VipTerms} />
      <Route path={"/vip/privacy"} component={VipPrivacy} />
      <Route path={"/vip/staff-register"} component={VipStaffRegistration} />
      <Route path={"/vip/qr-test"} component={VipQrTest} />

      {ACCOUNT_PATHS.map(path => (
        <Route key={path} path={path} component={AccountApp} />
      ))}

      <Route path={"/admin"} component={AdminAccess} />
      {ADMIN_PATHS.map(path => (
        <Route key={path} path={path} component={AdminAccess} />
      ))}
      {/* المساران التشغيليان الإلزاميان بعقود صريحة (يطلبها integration-audit). */}
      <Route path={"/admin/product-intake"} component={AdminAccess} />
      <Route path={"/admin/vip-operations"} component={AdminAccess} />

      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <SkipLink />
      <Suspense
        fallback={
          <div
            className="min-h-screen bg-brand-cream"
            role="status"
            aria-live="polite"
            aria-label="جاري تحميل الصفحة"
          />
        }
      >
        <Router />
        <InquiryBasket />
      </Suspense>
    </ErrorBoundary>
  );
}

export default App;
