// URL gốc của site — dùng cho canonical, sitemap, Open Graph, JSON-LD.
// Domain chính thức: https://www.vocab-shoot.io.vn (bản www — apex
// vocab-shoot.io.vn đang 308 về www, nên canonical PHẢI là www thì Google
// mới không coi apex/www là 2 site trùng nội dung).
// Domain Vercel cũ vocab-shooter.vercel.app được 301 về domain này
// (xem redirects() trong next.config.mjs).
// Khi đổi domain, set NEXT_PUBLIC_SITE_URL bằng domain mới trong
// Vercel → Settings → Environment Variables — env sẽ thắng default này.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.vocab-shoot.io.vn";
