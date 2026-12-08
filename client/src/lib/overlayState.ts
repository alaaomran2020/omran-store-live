import { useSyncExternalStore } from "react";

/**
 * حالة الطبقات العائمة (نافذة تفاصيل المنتج) كحالة واجهة مشتركة.
 *
 * شريط الاستفسار العائم يُخفى أثناء فتح نافذة المنتج حتى لا يغطي أزرارها على
 * الموبايل. الحالة عالمية لأن الشريط يُركَّب أعلى شجرة الصفحات بينما النافذة
 * تُدار داخل صفحة الكتالوج.
 */
let productDialogOpen = false;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

export function setProductDialogOpen(open: boolean) {
  const next = Boolean(open);
  if (next === productDialogOpen) return;
  productDialogOpen = next;
  emit();
}

export function isProductDialogOpen(): boolean {
  return productDialogOpen;
}

export function subscribeProductDialog(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** اختبارات/إعادة تحميل: إعادة الحالة إلى مغلقة بلا إشعار زائد. */
export function resetProductDialogState() {
  productDialogOpen = false;
  emit();
}

export function useProductDialogOpen(): boolean {
  return useSyncExternalStore(subscribeProductDialog, isProductDialogOpen, () => false);
}
