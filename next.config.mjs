import bundleAnalyzer from "@next/bundle-analyzer";

const withBundleAnalyzer = bundleAnalyzer({
  // Chạy `ANALYZE=1 npm run build` để mở báo cáo bundle (dev-only).
  enabled: process.env.ANALYZE === "1",
});

/**
 * @type {import('next').NextConfig}
 *
 * LƯU Ý (v2.1): đã BỎ `output: "export"` vì đăng nhập Supabase cần server
 * (middleware làm mới session, API route /api/progress, trang /ho-so động).
 * Deploy trên Vercel (server), KHÔNG còn deploy tĩnh lên GitHub Pages nữa.
 * Các trang từ vựng / trang chủ vẫn được pre-render (xem build output),
 * chỉ riêng header tài khoản là dynamic (stream qua Suspense).
 */
const nextConfig = {
  // images.unoptimized đã bỏ (còn sót từ thời static export):
  // deploy trên Vercel thì dùng tối ưu ảnh mặc định của Next.js.

  /**
   * Chuyển domain 2026-12-04: vocab-shooter.vercel.app → www.vocab-shoot.io.vn.
   * Redirect 301 theo host: mọi URL cũ (kể cả /sitemap.xml, /tu-vung/...)
   * đều chuyển về URL tương ứng trên domain mới, giữ nguyên đường dẫn.
   * Đây là cách Google khuyên cho đổi domain: giữ lại toàn bộ thứ hạng
   * của URL cũ thay vì để 2 domain cùng nội dung (duplicate content).
   * Apex vocab-shoot.io.vn đã 308 về www ở tầng Vercel nên không cần rule riêng.
   */
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "vocab-shooter.vercel.app" }],
        destination: "https://www.vocab-shoot.io.vn/:path*",
        permanent: true,
      },
    ];
  },
};

export default withBundleAnalyzer(nextConfig);
