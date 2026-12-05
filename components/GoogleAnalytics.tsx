// Google Analytics 4 (GA4): tải gtag.js + gtag('config', ID) trên mọi trang.
// Measurement ID mặc định G-7EHTMFVW5X (property GA4 của site); có thể ghi đè
// bằng NEXT_PUBLIC_GA_MEASUREMENT_ID trong Vercel → Settings → Environment
// Variables. Lưu ý: đừng thêm thẻ GA4 trong GTM nữa — GA4 đã chạy trực tiếp
// ở đây, thêm nữa sẽ đếm trùng lượt xem (GTM chỉ còn dùng cho thẻ khác).
import Script from "next/script";

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "G-7EHTMFVW5X";

export function hasGaMeasurementId(): boolean {
  return GA_MEASUREMENT_ID.startsWith("G-") && GA_MEASUREMENT_ID.length > 3;
}

export default function GoogleAnalytics() {
  if (!hasGaMeasurementId()) return null;
  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}');`}
      </Script>
    </>
  );
}
