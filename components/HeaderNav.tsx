// Phần điều hướng của header (client): tagline + tài khoản + nút đổi ngôn
// ngữ + lửa streak. Nhận user/streak từ SiteHeader (server) qua props để
// không phải fetch session ở client.
"use client";

import Link from "next/link";
import { LanguageSwitcher, useLanguage } from "@/components/LanguageProvider";
import SignOutButton from "@/components/SignOutButton";

export interface HeaderUser {
  displayName: string;
  email?: string;
}

export default function HeaderNav({
  user,
  streak,
}: {
  user: HeaderUser | null;
  /** Chuỗi ngày chơi hiện tại (null = chưa đăng nhập / chưa có chuỗi). */
  streak: number | null;
}) {
  const { t } = useLanguage();
  return (
    <>
      <p className="tagline">{t("tagline")}</p>
      <nav className="main-nav" aria-label="Điều hướng chính">
        <Link href="/">{t("home")}</Link>
        <Link href="/tu-vung/kho-tu">{t("vocabBankTitle")}</Link>
        <Link href="/tu-vung">{t("vocabNav")}</Link>
        <Link href="/cach-choi">{t("howToNav")}</Link>
      </nav>
      <nav className="auth-nav" aria-label="Tài khoản">
        <LanguageSwitcher />
        {user ? (
          <>
            {streak !== null && streak > 0 && (
              <Link
                className="streak-flame"
                href="/ho-so"
                title={`${t("streakTitle")}: ${t("streakDays", { n: streak })}`}
              >
                🔥 {streak}
              </Link>
            )}
            <span className="auth-user" title={user.email}>
              👋 {user.displayName}
            </span>
            <Link className="auth-pill" href="/ho-so">
              {t("profile")}
            </Link>
            <SignOutButton />
          </>
        ) : (
          <Link className="auth-pill" href="/dang-nhap">
            {t("login")}
          </Link>
        )}
      </nav>
    </>
  );
}
