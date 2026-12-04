import AuthForm from "@/components/AuthForm";
import VerifiedToast from "@/components/VerifiedToast";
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
  searchParams: Promise<{ next?: string; verified?: string; error?: string }>;
}) {
  const params = await searchParams;
  return (
    <section className="auth-page">
      <VerifiedToast verified={params.verified === "1"} error={params.error} />
      <div className="auth-page-inner">
        <h1 className="auth-page-title">Đăng nhập</h1>
        <p className="auth-page-sub">
          Chào mừng quay lại! Tiến trình chơi của bạn sẽ được lưu vào tài khoản.
        </p>
        <AuthForm initialMode="login" next={params.next} />
        <p className="auth-trust">Miễn phí • Không spam • Đồng bộ tiến trình trên mọi thiết bị</p>
      </div>
    </section>
  );
}
