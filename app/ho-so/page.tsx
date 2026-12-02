// Trang Hồ sơ: tổng kết tiến trình chơi của user đang đăng nhập.
// Server Component: chưa đăng nhập thì chuyển sang /dang-nhap (middleware
// đã chặn ở ngoài, đây là lớp kiểm tra thứ hai).
// Trang này KHÔNG có trong sitemap (nội dung riêng tư của từng tài khoản).
import Link from "next/link";
import { redirect } from "next/navigation";
import ChangePasswordForm from "@/components/ChangePasswordForm";
import { createClient } from "@/lib/supabase/server";
import { getProgressSummary } from "@/lib/progress";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Hồ sơ của tôi — Vocab Shooter",
  description:
    "Xem tiến trình chơi game luyện từ vựng của bạn: điểm cao nhất, số ván đã chơi và lịch sử các ván gần đây.",
  keywords: ["hồ sơ vocab shooter", "tiến trình chơi game"],
  canonical: "/ho-so",
  robots: { index: false, follow: true },
});

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/dang-nhap?next=/ho-so");

  // Tên hiển thị: lấy từ profile (được tạo tự động khi đăng ký), fallback email.
  let displayName = user.email ?? "";
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.display_name) displayName = profile.display_name as string;

  const summary = await getProgressSummary(supabase, user.id);

  return (
    <div className="page-head">
      <h1>👤 Hồ sơ của tôi</h1>
      <p>
        Xin chào, <b>{displayName}</b> ({user.email})
      </p>

      <div className="profile-stats">
        <div>
          <span>⭐ Điểm cao nhất</span>
          <b>{summary.bestScore}</b>
        </div>
        <div>
          <span>🎮 Số ván đã chơi</span>
          <b>{summary.totalGames}</b>
        </div>
        <div>
          <span>✅ Tổng từ bắt đúng</span>
          <b>{summary.totalCorrect}</b>
        </div>
        <div>
          <span>⌨️ WPM cao nhất</span>
          <b>{summary.bestWpm}</b>
        </div>
      </div>

      <section className="seo-section" aria-label="Lịch sử chơi gần đây">
        <h2>Lịch sử chơi gần đây</h2>
        {summary.recent.length === 0 ? (
          <p>
            Bạn chưa có ván nào được lưu. <Link href="/">Chơi ngay</Link> để bắt đầu lưu tiến trình!
          </p>
        ) : (
          <table className="profile-table">
            <thead>
              <tr>
                <th>Ngày chơi</th>
                <th>Điểm</th>
                <th>Level</th>
                <th>WPM</th>
                <th>Chính xác</th>
                <th>Từ đúng / thoát</th>
              </tr>
            </thead>
            <tbody>
              {summary.recent.map((s) => (
                <tr key={s.id}>
                  <td>
                    {new Date(s.played_at).toLocaleString("vi-VN", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td>{s.score}</td>
                  <td>{s.level}</td>
                  <td>{s.wpm}</td>
                  <td>{s.accuracy}%</td>
                  <td>
                    {s.correct_count} / {s.missed_count}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="seo-section" aria-label="Đổi mật khẩu">
        <h2>Đổi mật khẩu</h2>
        <ChangePasswordForm />
      </section>

      <p>
        <Link href="/">▶ Chơi tiếp</Link>
      </p>
    </div>
  );
}
