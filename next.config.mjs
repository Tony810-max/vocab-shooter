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
};

export default withBundleAnalyzer(nextConfig);
