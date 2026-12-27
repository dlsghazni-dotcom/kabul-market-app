# هرات مارکت

نسخهٔ وب پیش‌رونده (PWA) در پوشهٔ `www` قرار دارد.

## اجرای محلی PWA
محتویات پوشهٔ `www` را روی یک میزبان HTTPS منتشر کنید. فایل‌های manifest و service worker برای نصب و نگهداری پوستهٔ برنامه در حالت آفلاین آماده‌اند.

## ساخت APK آزمایشی
از پوشهٔ `herat-market` اجرا کنید:

```bash
npm install
npx cap add android
npx cap sync android
cd android
./gradlew assembleDebug
```

فایل خروجی:
`android/app/build/outputs/apk/debug/app-debug.apk`

Workflow گیت‌هاب نیز با هر تغییر روی شاخهٔ `herat-market` تلاش می‌کند APK آزمایشی بسازد و به‌صورت artifact ذخیره کند.

## محدودیت آفلاین
پوستهٔ برنامه کش می‌شود؛ دریافت آگهی‌ها، ورود، ثبت آگهی، پیام‌ها و آپلودها برای کارکرد کامل به اینترنت نیاز دارند.
