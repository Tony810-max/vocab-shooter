// URL gốc của site — dùng cho canonical, sitemap, Open Graph, JSON-LD.
// Đổi qua biến môi trường NEXT_PUBLIC_SITE_URL khi deploy ở domain khác.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://tony810-max.github.io/vocab-shooter";
