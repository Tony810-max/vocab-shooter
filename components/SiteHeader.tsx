// Header site — Server Component: lấy user đang đăng nhập ở phía server
// (không hiện nhầm trạng thái rồi mới đổi như khi đọc session ở client).
// Được bọc trong <Suspense> ở layout để các trang tĩnh vẫn pre-render được:
// phần header sẽ stream vào sau, còn nội dung SEO thì render tĩnh như cũ.
import Link from "next/link";
import SiteTitle from "@/components/SiteTitle";
import SignOutButton from "@/components/SignOutButton";
import { getSessionUser } from "@/lib/supabase/server";

export default async function SiteHeader() {
  const user = await getSessionUser();

  // Tên hiển thị: ưu tiên display_name trong user_metadata (đặt lúc đăng ký).
  const displayName =
    (user?.user_metadata?.display_name as string | undefined) || user?.email || "";

  return (
    <header className="site-header">
      <SiteTitle />
      <p className="tagline">Nhìn từ • Gõ đúng • Bắn cá • Nhớ từ!</p>

      <nav className="auth-nav" aria-label="Tài khoản">
        {user ? (
          <>
            <span className="auth-user" title={user.email}>
              👋 {displayName}
            </span>
            <Link className="auth-pill" href="/ho-so">
              Hồ sơ
            </Link>
            <SignOutButton />
          </>
        ) : (
          <Link className="auth-pill" href="/dang-nhap">
            Đăng nhập
          </Link>
        )}
      </nav>
    </header>
  );
}

/** Fallback trong lúc header đang stream: giữ chỗ để tránh nhảy layout. */
export function SiteHeaderFallback() {
  return (
    <header className="site-header">
      <SiteTitle />
      <p className="tagline">Nhìn từ • Gõ đúng • Bắn cá • Nhớ từ!</p>
      <nav className="auth-nav" aria-label="Tài khoản">
        <span aria-hidden="true">&nbsp;</span>
      </nav>
    </header>
  );
}
