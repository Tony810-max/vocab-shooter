import type { Metadata } from "next";
import { Suspense } from "react";
import { Be_Vietnam_Pro } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import GoogleAnalytics from "@/components/GoogleAnalytics";
import { GoogleTagManagerBody, GoogleTagManagerHead } from "@/components/GoogleTagManager";
import JsonLd from "@/components/JsonLd";
import { LanguageProvider } from "@/components/LanguageProvider";
import SiteHeader, { SiteHeaderFallback } from "@/components/SiteHeader";
import { ADSENSE_CLIENT_ID, hasRealClientId } from "@/lib/ads-config";
import { OG_IMAGE, webApplicationJsonLd } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { VOCAB } from "@/lib/vocab";

// Font tiếng Việt (next/font, display:swap): tải ở build-time, không <link> ngoài.
const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    // Phải giống hệt tiêu đề trang chủ (app/page.tsx): Next.js không ghép
    // hậu tố template khi tiêu đề bằng đúng default.
    default: "Vocab Shooter — Game Học Từ Vựng Tiếng Anh Miễn Phí",
    template: "%s | Vocab Shooter — Xạ thủ bắn từ vựng",
  },
  description: `Vocab Shooter — game học từ vựng tiếng Anh miễn phí: nhìn từ, gõ đúng, bắn cá! Luyện ${VOCAB.length} từ vựng A1–B2 vui như chơi game, ngay trên trình duyệt.`,
  keywords: [
    "vocab shooter",
    "game học từ vựng",
    "game từ vựng tiếng anh",
    "học từ vựng tiếng anh",
    "game học tiếng anh",
    "từ vựng A1 A2 B1 B2",
    "typing game",
    "game gõ phím",
    "luyện từ vựng",
    "học tiếng anh qua game",
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    url: SITE_URL,
    siteName: "Vocab Shooter",
    title: "Vocab Shooter — Game Học Từ Vựng Tiếng Anh Miễn Phí",
    description: `Game học từ vựng tiếng Anh miễn phí: nhìn từ, gõ đúng, bắn cá! Luyện ${VOCAB.length} từ vựng A1–B2 ngay trên trình duyệt.`,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vocab Shooter — Game Học Từ Vựng Tiếng Anh Miễn Phí",
    description: `Game học từ vựng tiếng Anh miễn phí: nhìn từ, gõ đúng, bắn cá! Luyện ${VOCAB.length} từ vựng A1–B2 ngay trên trình duyệt.`,
    images: [OG_IMAGE.url],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <head>
        {/* Preconnect AdSense + thẻ meta xác minh quyền sở hữu cho AdSense,
            chỉ khi đã cấu hình Publisher ID thật. Thẻ meta này để phương
            pháp xác minh "Thẻ meta" trong AdSense cũng dùng được (dự phòng
            cho phương pháp ads.txt). */}
        {hasRealClientId() && (
          <>
            <meta name="google-adsense-account" content={ADSENSE_CLIENT_ID} />
            <link rel="preconnect" href="https://pagead2.googlesyndication.com" />
            <link rel="preconnect" href="https://googleads.g.doubleclick.net" />
          </>
        )}
        {/* Google Tag Manager: container GTM-P6J4LNV7, tải trên mọi trang. */}
        <GoogleTagManagerHead />
      </head>
      <body className={beVietnamPro.className}>
        <GoogleTagManagerBody />
        {/* GA4: chỉ tải khi đã set NEXT_PUBLIC_GA_MEASUREMENT_ID. */}
        <GoogleAnalytics />
        <JsonLd data={webApplicationJsonLd()} />
        {/* LanguageProvider: nút VI | EN ở header đổi ngôn ngữ giao diện
            (game, form đăng nhập, hồ sơ, nhãn trang từ). Nội dung SEO giữ
            tiếng Việt. Header lấy user ở server (không flash sai trạng thái).
            Bọc trong Suspense để phần còn lại của trang vẫn pre-render tĩnh được. */}
        <LanguageProvider>
          <Suspense fallback={<SiteHeaderFallback />}>
            <SiteHeader />
          </Suspense>

          <main>{children}</main>
        </LanguageProvider>

        <footer className="site-footer">
          <nav className="footer-nav" aria-label="Điều hướng chính">
            <Link href="/">Trang chủ</Link>
            <Link href="/tu-vung/kho-tu">Kho từ vựng</Link>
            <Link href="/tu-vung">Từ vựng A1–B2</Link>
            <Link href="/cach-choi">Cách chơi</Link>
            <Link href="/privacy">Chính sách bảo mật</Link>
          </nav>
          <p>
            Vocab Shooter — game luyện từ vựng tiếng Anh qua gõ phím. Lấy cảm hứng từ video Bvocab
            trên TikTok.
          </p>
          <p>
            <Link href="/privacy">Chính sách bảo mật / Privacy Policy</Link>
            {" • "}
            <a href="https://github.com/Tony810-max/vocab-shooter">Mã nguồn trên GitHub</a>
          </p>
        </footer>
      </body>
    </html>
  );
}
