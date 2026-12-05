// Google Tag Manager (GTM): container GTM-P6J4LNV7 — đoạn mã chính thức của
// Google, đặt trong <head> của mọi trang (xem app/layout.tsx) + <noscript>
// ngay sau khi mở <body>. GTM tự nó không gửi số liệu Analytics: trong
// container phải có thẻ GA4 (Tags → GA4 Configuration → Measurement ID G-…,
// trigger All Pages, rồi Submit/Publish) thì số liệu mới hiện trong GA4.
// (Mã gốc anh đưa chỉ tải gtm.js mà không đẩy sự kiện gtm.start nên các thẻ
// All Pages trong container sẽ không chạy — mẫu chuẩn này mới kích hoạt đủ.)
export const GTM_ID = "GTM-P6J4LNV7";

export function GoogleTagManagerHead() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`,
      }}
    />
  );
}

export function GoogleTagManagerBody() {
  return (
    <noscript>
      <iframe
        src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
        height="0"
        width="0"
        style={{ display: "none", visibility: "hidden" }}
      />
    </noscript>
  );
}
