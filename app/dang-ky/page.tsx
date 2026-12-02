import AuthForm from "@/components/AuthForm";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Đăng ký — Vocab Shooter",
  description:
    "Tạo tài khoản Vocab Shooter miễn phí để lưu tiến trình chơi, điểm cao nhất và từ đã học.",
  keywords: ["đăng ký vocab shooter", "tạo tài khoản game từ vựng"],
  canonical: "/dang-ky",
  robots: { index: false, follow: true },
});

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return (
    <section className="auth-page">
      <div className="auth-page-inner">
        <h1 className="auth-page-title">Đăng ký</h1>
        <p className="auth-page-sub">
          Tạo tài khoản miễn phí — tiến trình chơi sẽ được lưu và đồng bộ trên mọi thiết bị.
        </p>
        <AuthForm initialMode="register" next={params.next} />
        <p className="auth-trust">Miễn phí • Không spam • Đồng bộ tiến trình trên mọi thiết bị</p>
      </div>
    </section>
  );
}
