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
    <div className="page-head">
      <h1>Đăng ký</h1>
      <p>Tạo tài khoản miễn phí — tiến trình chơi sẽ được lưu và đồng bộ trên mọi thiết bị.</p>
      <AuthForm initialMode="register" next={params.next} />
    </div>
  );
}
