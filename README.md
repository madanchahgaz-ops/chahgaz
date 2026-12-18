# سامانه معدن چاه‌گز — انتشار مستقل
رابط کاربری روی Cloudflare Pages ارائه می‌شود و API از طریق `_worker.js` به Web App فعلی Apps Script هدایت می‌شود.
- `index.html`: رابط کامل فارسی سامانه، مستقل از محیط Apps Script.
- `_worker.js`: واسط سروری API؛ آدرس Apps Script در مرورگر کاربران نمایش داده نمی‌شود.
- `manifest.webmanifest` و `sw.js`: نصب‌پذیری PWA.
در Cloudflare Pages مخزن را به branch برابر `main` متصل کنید، Framework preset را روی None بگذارید، Build command را خالی و Build output directory را `.` قرار دهید.
تا قبل از آزمایش ورود، ثبت غذا و گزارش‌ها، لینک قبلی را غیرفعال نکنید. هیچ داده یا شیتی در این تغییر دست‌کاری نمی‌شود.