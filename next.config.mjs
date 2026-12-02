import bundleAnalyzer from "@next/bundle-analyzer";

const withBundleAnalyzer = bundleAnalyzer({
  // Chạy `ANALYZE=1 npm run build` để mở báo cáo bundle (dev-only).
  enabled: process.env.ANALYZE === "1",
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: `npm run build` tạo thư mục `out/` chứa site tĩnh,
  // deploy được cả lên GitHub Pages lẫn Vercel.
  output: "export",
  images: { unoptimized: true },
  // Chỉ thêm basePath khi build cho GitHub Pages (project site):
  //   GITHUB_PAGES=true npm run build
  // Vercel (domain riêng / *.vercel.app) KHÔNG cần basePath.
  ...(process.env.GITHUB_PAGES === "true" ? { basePath: "/vocab-shooter" } : {}),
};

export default withBundleAnalyzer(nextConfig);
