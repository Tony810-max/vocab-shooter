// Google Analytics 4 (GA4): chỉ tải khi đã cấu hình Measurement ID.
// Tạo property GA4 rồi set NEXT_PUBLIC_GA_MEASUREMENT_ID (vd: G-XXXXXXXXXX)
// trong Vercel → Settings → Environment Variables. Chưa set thì không tải
// gì thêm — site vẫn chạy bình thường, không có request nào tới Google.
import Script from "next/script";

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? "";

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
