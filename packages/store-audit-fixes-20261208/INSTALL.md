# خطوات التطبيق

## 1. التحقق قبل التطبيق
```bash
git fetch origin
git switch delivery/store-audit-fixes-20261208
pnpm install --frozen-lockfile
pnpm check      # يجب أن يمر بلا أخطاء
pnpm test       # 399 اختبارًا ناجحًا
pnpm build      # ينتج dist/public
```

## 2. التحقق من الحزمة
```bash
cd packages/store-audit-fixes-20261208
sha256sum -c SHA256SUMS
```

## 3. التطبيق
- الطريقة الموصى بها: مراجعة `CHANGES.diff` ثم دمج الفرع في فرع نشر خاص به، أو تطبيق الفرق:
```bash
git switch main
git switch -c deploy/store-audit-20261208
git merge --no-ff delivery/store-audit-fixes-20261208
```
- النشر يتم بخط الأنابيب الحالي (Cloudflare Workers Assets). **لم أنشر شيئًا ولم ألمس أي إعداد في Cloudflare.**

## 4. تحقق بعد النشر (5 دقائق)
1. الرئيسية: مشاركة الرابط في واتساب يجب أن تُظهر كارت «عمران تويز» الجديد.
2. صفحة منتج: افتح رابطًا قديمًا مثل `/products/p/OMR-RAM-0037` — يجب أن يحوّل إلى رابط بالاسم.
3. `/popup` ما زال يعمل عند فتحه مباشرة، لكنه لم يعد في القوائم ولا في خريطة الموقع.
4. الفوتر: رابط إنستجرام يفتح `@omran_for_toys_gifts`.
5. موبايل: زرّا الهيرو داخل الشاشة، و«الجملة B2B» في شريط التنقل.
