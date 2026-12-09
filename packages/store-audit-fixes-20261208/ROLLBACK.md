# خطوات الرجوع

كل شيء في فرع واحد، والرجوع لا يمسّ البيانات ولا الإعدادات.

## قبل النشر (على الفرع)
```bash
git switch delivery/store-audit-fixes-20261208
git revert --no-edit 4dd9db1      # يرجّع الكود والحزمة معًا
```
أو حذف الفرع بالكامل إن لم يُدمج:
```bash
git branch -D delivery/store-audit-fixes-20261208
git push origin --delete delivery/store-audit-fixes-20261208
```

## بعد النشر
1. ارجع لآخر كوميت على `main` قبل الدمج وأعد النشر بالخط الحالي:
```bash
git switch main
git revert --no-edit <merge-commit>
git push origin main        # بيدك أنت، ليس مني
```
2. أو من لوحة Cloudflare: أعد نشر النسخة السابقة (Deployments → النسخة السابقة → Rollback).

## ملاحظات
- الصور الأصلية `*-original.jpg` لم تُفقد: موجودة في تاريخ `main`، ويمكن استرجاعها بـ:
```bash
git checkout 90fd7ea -- public/products/processed/toys-20261120/
git checkout 90fd7ea -- public/catalog/products.csv
```
- روابط المنتجات القديمة تعمل في كل الأحوال: التحويلات مضافة في `_redirects` وفي صفحات HTML، ولو رجع الكود القديم تعمل الروابط القديمة كما كانت.
