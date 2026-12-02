// URL gốc của site — dùng cho canonical, sitemap, Open Graph, JSON-LD.
// Deploy trên Vercel nên mặc định là domain Vercel của project.
// Khi dùng domain riêng, set NEXT_PUBLIC_SITE_URL bằng domain đó
// (vd: https://vocabshooter.vn) trong Vercel → Settings → Environment Variables.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://vocab-shooter.vercel.app";
