import AuthForm from "@/components/AuthForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Đăng nhập — Vocab Shooter",
  description:
    "Đăng nhập Vocab Shooter để lưu tiến trình chơi, điểm cao nhất và từ đã học trên mọi thiết bị.",
  keywords: ["đăng nhập vocab shooter", "tài khoản game từ vựng"],
  canonical: "/dang-nhap",
  robots: { index: false, follow: true },
});

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="page-head">
      <h1>Đăng nhập</h1>
      <p>Chào mừng quay lại! Tiến trình chơi của bạn sẽ được lưu vào tài khoản.</p>
      <AuthForm initialMode="login" next={params.next} />
    </div>
  );
}
