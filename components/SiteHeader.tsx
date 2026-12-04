// Header site — Server Component: lấy user đang đăng nhập ở phía server
// (không hiện nhầm trạng thái rồi mới đổi như khi đọc session ở client).
// Được bọc trong <Suspense> ở layout để các trang tĩnh vẫn pre-render được:
// phần header sẽ stream vào sau, còn nội dung SEO thì render tĩnh như cũ.
// Chuỗi ngày chơi (streak) cũng đọc ở server để hiện lửa 🔥 ngay trên header.
import Link from "next/link";
import HeaderNav from "@/components/HeaderNav";
import { LanguageSwitcher } from "@/components/LanguageProvider";
import SiteTitle from "@/components/SiteTitle";
import { getStreak } from "@/lib/progress";
import { createClient, getSessionUser } from "@/lib/supabase/server";

export default async function SiteHeader() {
  const user = await getSessionUser();

  // Tên hiển thị: ưu tiên display_name trong user_metadata (đặt lúc đăng ký).
  const displayName =
    (user?.user_metadata?.display_name as string | undefined) || user?.email || "";

  let streak: number | null = null;
  if (user) {
    try {
      const supabase = await createClient();
      const info = await getStreak(supabase, user.id);
      streak = info && info.current > 0 ? info.current : null;
    } catch {
      streak = null;
    }
  }

  return (
    <header className="site-header">
      <SiteTitle />
      <HeaderNav user={user ? { displayName, email: user.email } : null} streak={streak} />
    </header>
  );
}

/** Fallback trong lúc header đang stream: giữ chỗ để tránh nhảy layout. */
export function SiteHeaderFallback() {
  return (
    <header className="site-header">
      <SiteTitle />
      <p className="tagline">Nhìn từ • Gõ đúng • Bắn cá • Nhớ từ!</p>
      <nav className="main-nav" aria-label="Điều hướng chính">
        <Link href="/">Trang chủ</Link>
        <Link href="/tu-vung/kho-tu">Kho từ vựng</Link>
        <Link href="/tu-vung">Từ vựng A1–B2</Link>
        <Link href="/cach-choi">Cách chơi</Link>
      </nav>
      <nav className="auth-nav" aria-label="Tài khoản">
        <LanguageSwitcher />
        <span aria-hidden="true">&nbsp;</span>
      </nav>
    </header>
  );
}
