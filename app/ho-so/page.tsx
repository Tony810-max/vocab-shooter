// Trang Hồ sơ: tổng kết tiến trình chơi của user đang đăng nhập.
// Server Component: chưa đăng nhập thì chuyển sang /dang-nhap (middleware
// đã chặn ở ngoài, đây là lớp kiểm tra thứ hai).
// Trang này KHÔNG có trong sitemap (nội dung riêng tư của từng tài khoản).
import Link from "next/link";
import { redirect } from "next/navigation";
import ChangePasswordForm from "@/components/ChangePasswordForm";
import { getServerT } from "@/lib/i18n-server";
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
  const { locale, t } = await getServerT();

  // Tên hiển thị: lấy từ profile (được tạo tự động khi đăng ký), fallback email.
  let displayName = user.email ?? "";
  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.display_name) displayName = profile.display_name as string;

  const summary = await getProgressSummary(supabase, user.id);
  const streak = summary.streak;

  return (
    <div className="page-head">
      <h1>👤 {t("profileTitle")}</h1>
      <p>
        {t("hello")}, <b>{displayName}</b> ({user.email})
      </p>

      <div className="profile-stats">
        <div>
          <span>⭐ {t("bestScore")}</span>
          <b>{summary.bestScore}</b>
        </div>
        <div>
          <span>🎮 {t("totalGames")}</span>
          <b>{summary.totalGames}</b>
        </div>
        <div>
          <span>✅ {t("totalCorrect")}</span>
          <b>{summary.totalCorrect}</b>
        </div>
        <div>
          <span>⌨️ {t("bestWpm")}</span>
          <b>{summary.bestWpm}</b>
        </div>
        <div>
          <span>🔥 {t("streakCurrent")}</span>
          <b>{streak ? t("streakDays", { n: streak.current }) : "—"}</b>
        </div>
        <div>
          <span>🏆 {t("streakLongest")}</span>
          <b>{streak ? t("streakDays", { n: streak.longest }) : "—"}</b>
        </div>
      </div>

      <p>
        {streak && streak.current > 0
          ? streak.playedToday
            ? t("streakPlayedToday")
            : t("streakNotToday")
          : t("streakNotToday")}
      </p>

      <section className="seo-section" aria-label="Lịch sử chơi gần đây">
        <h2>{t("recentHistory")}</h2>
        {summary.recent.length === 0 ? (
          <p>
            {t("noGames")} <Link href="/">{t("playNow")}</Link>
          </p>
        ) : (
          <table className="profile-table">
            <thead>
              <tr>
                <th>{t("datePlayed")}</th>
                <th>{t("score")}</th>
                <th>{t("level")}</th>
                <th>{t("wpm")}</th>
                <th>{t("accuracy")}</th>
                <th>{t("wordsColumn")}</th>
              </tr>
            </thead>
            <tbody>
              {summary.recent.map((s) => (
                <tr key={s.id}>
                  <td>
                    {new Date(s.played_at).toLocaleString(locale === "en" ? "en-GB" : "vi-VN", {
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
        <h2>{t("changePasswordTitle")}</h2>
        <ChangePasswordForm />
      </section>

      <p>
        <Link href="/">▶ {t("backToGame")}</Link>
      </p>
    </div>
  );
}
