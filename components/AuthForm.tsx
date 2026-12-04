// Form đăng nhập / đăng ký / quên mật khẩu (email + mật khẩu) qua Supabase Auth.
// Dùng chung cho trang /dang-nhap và /dang-ky (chỉ khác mode ban đầu).
// Lỗi Supabase được dịch sang tiếng Việt thân thiện; sau khi đăng ký,
// nếu Supabase trả về session luôn (đã tắt xác nhận email) thì đăng nhập
// thẳng, còn không thì nhắc người dùng kiểm tra email xác nhận.
// Quên mật khẩu: gửi email đặt lại, link trong email đưa về /ho-so
// (đã đăng nhập sau khi đổi code) nơi có form đổi mật khẩu.
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/components/LanguageProvider";
import { SUPABASE_ANON_KEY, createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Locale } from "@/lib/i18n";

type Mode = "login" | "register" | "forgot";

/** Dịch lỗi Supabase sang ngôn ngữ giao diện, câu chữ dễ hiểu. */
function translateError(message: string, locale: Locale): string {
  const m = message.toLowerCase();
  const en = locale === "en";
  if (m.includes("invalid login credentials"))
    return en ? "Email or password is incorrect." : "Email hoặc mật khẩu chưa đúng.";
  if (m.includes("email not confirmed"))
    return en
      ? "This email isn't confirmed yet. Check your inbox and click the confirmation link."
      : "Email này chưa được xác nhận. Hãy kiểm tra hộp thư và bấm link xác nhận.";
  if (m.includes("user already registered") || m.includes("already registered"))
    return en
      ? "This email already has an account. Please log in."
      : "Email này đã có tài khoản. Hãy đăng nhập.";
  if (m.includes("password should be at least 6"))
    return en ? "Password must be at least 6 characters." : "Mật khẩu phải có ít nhất 6 ký tự.";
  if (m.includes("secret api key"))
    return en
      ? "This site is misconfigured: the Supabase Secret key was put in a browser setting. Use the Publishable key (anon key) for NEXT_PUBLIC_SUPABASE_ANON_KEY."
      : "Site đang cấu hình sai: key bí mật (Secret key) đã bị đưa vào phần chạy trên trình duyệt. Hãy dùng Publishable key (anon key) cho NEXT_PUBLIC_SUPABASE_ANON_KEY.";
  if (m.includes("invalid format") && m.includes("email"))
    return en ? "Email format is invalid." : "Email chưa đúng định dạng.";
  if (m.includes("email rate limit") || m.includes("rate limit"))
    return en
      ? "Too many attempts. Please wait a few minutes and try again."
      : "Bạn thử quá nhiều lần. Hãy chờ vài phút rồi thử lại.";
  if (m.includes("email link is invalid") || m.includes("expired"))
    return en
      ? "The confirmation link expired or is invalid. Please sign up again."
      : "Link xác nhận đã hết hạn hoặc không hợp lệ. Hãy đăng ký lại.";
  if (m.includes("fetch") || m.includes("network") || m.includes("failed to fetch"))
    return en
      ? "Couldn't reach the login server. Check your connection and try again."
      : "Không kết nối được tới máy chủ đăng nhập. Kiểm tra mạng rồi thử lại.";
  return message.length > 0 && message.length <= 200
    ? message
    : en
      ? "Something went wrong. Please try again."
      : "Đã có lỗi xảy ra. Hãy thử lại.";
}

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
      {off && <line x1="4" y1="4" x2="20" y2="20" />}
    </svg>
  );
}

export default function AuthForm({
  initialMode,
  next,
}: {
  initialMode: "login" | "register";
  next?: string;
}) {
  const router = useRouter();
  const { t, locale } = useLanguage();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sentEmail, setSentEmail] = useState<"signup" | "reset" | null>(null);
  const [resent, setResent] = useState(false);

  const redirectTo = next && next.startsWith("/") ? next : "/";

  function switchMode(nextMode: Mode) {
    setMode(nextMode);
    setError("");
    setSentEmail(null);
    setResent(false);
    setConfirmPassword("");
  }

  async function resendEmail() {
    if (!isSupabaseConfigured()) return;
    setLoading(true);
    try {
      const supabase = createClient();
      if (sentEmail === "signup") {
        // Gửi lại phải kèm emailRedirectTo như lúc đăng ký, không thì link
        // xác thực về thẳng Site URL thay vì qua /auth/callback.
        await supabase.auth.resend({
          type: "signup",
          email: email.trim(),
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTo)}&flow=verify`,
          },
        });
      } else {
        await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/auth/callback?next=/ho-so&flow=reset`,
        });
      }
      setResent(true);
    } finally {
      setLoading(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResent(false);
    if (!isSupabaseConfigured()) {
      setError(t("supabaseMissing"));
      return;
    }
    // Cấu hình sai: Secret key lọt vào biến anon key thì Supabase chặn ngay
    // ("Forbidden use of secret API key in browser") — báo rõ luôn để khỏi
    // phải đoán, thay vì đợi server trả lỗi khó hiểu.
    if (SUPABASE_ANON_KEY.startsWith("sb_secret_")) {
      setError(t("secretKeyInBrowser"));
      return;
    }
    if (mode === "register" && password !== confirmPassword) {
      setError(t("passwordsDontMatch"));
      return;
    }
    if (mode !== "forgot" && password.length < 6) {
      setError(t("passwordMin6"));
      return;
    }
    setLoading(true);
    try {
      const supabase = createClient();
      if (mode === "login") {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) {
          setError(translateError(signInError.message, locale));
          return;
        }
        router.push(redirectTo);
        router.refresh();
      } else if (mode === "register") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { display_name: displayName.trim() || undefined },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTo)}&flow=verify`,
          },
        });
        if (signUpError) {
          setError(translateError(signUpError.message, locale));
          return;
        }
        if (data.session) {
          // Xác nhận email đang tắt: đăng ký xong là có session luôn.
          router.push(redirectTo);
          router.refresh();
        } else {
          setSentEmail("signup");
        }
      } else {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/auth/callback?next=/ho-so&flow=reset`,
        });
        if (resetError) {
          setError(translateError(resetError.message, locale));
          return;
        }
        setSentEmail("reset");
      }
    } finally {
      setLoading(false);
    }
  }

  if (sentEmail) {
    return (
      <div className="auth-card">
        <div className="auth-mail-badge" aria-hidden="true">
          <svg
            width="40"
            height="40"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
        </div>
        <h2>{t("checkEmail")}</h2>
        <p className="auth-sent-to">
          {t("sentToLabel")} <b>{email}</b>
        </p>
        <p className="auth-sub">
          {sentEmail === "signup" ? t("signupSent", { email }) : t("resetSent", { email })}
        </p>
        <ol className="auth-steps">
          <li>{t("verifyStep1")}</li>
          <li>{t("verifyStep2")}</li>
          <li>{t("verifyStep3")}</li>
        </ol>
        {resent && (
          <p className="auth-success-note" role="status">
            {t("resentNote")}
          </p>
        )}
        <button className="btn btn-big" type="button" onClick={resendEmail} disabled={loading}>
          {loading ? t("sending") : t("resendEmail")}
        </button>
        <p className="auth-switch">
          <button type="button" className="link-button" onClick={() => switchMode("login")}>
            {t("backToLogin")}
          </button>
        </p>
      </div>
    );
  }

  return (
    <div className="auth-card">
      <div className="auth-logo" aria-hidden="true">
        VS
      </div>

      {mode !== "forgot" ? (
        <div className="auth-tabs" role="tablist" aria-label="Đăng nhập hoặc đăng ký">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            className={mode === "login" ? "auth-tab-active" : ""}
            onClick={() => switchMode("login")}
          >
            {t("loginTab")}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            className={mode === "register" ? "auth-tab-active" : ""}
            onClick={() => switchMode("register")}
          >
            {t("registerTab")}
          </button>
        </div>
      ) : (
        <h2>{t("forgotTitle")}</h2>
      )}

      <p className="auth-sub">
        {mode === "login" && t("loginSub")}
        {mode === "register" && t("registerSub")}
        {mode === "forgot" && t("forgotSub")}
      </p>

      <form onSubmit={onSubmit} noValidate>
        {mode === "register" && (
          <label className="auth-field">
            {t("displayNameLabel")}
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder={t("displayNamePh")}
              autoComplete="name"
              maxLength={60}
            />
          </label>
        )}

        <label className="auth-field">
          Email
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ban@example.com"
            autoComplete="email"
            required
          />
        </label>

        {mode !== "forgot" && (
          <>
            <label className="auth-field">
              {t("passwordLabel")}
              <span className="auth-pass-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t("passwordPh")}
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  className="auth-pass-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? t("hidePassword") : t("showPassword")}
                  title={showPassword ? t("hidePassword") : t("showPassword")}
                >
                  <EyeIcon off={!showPassword} />
                </button>
              </span>
            </label>
            {mode === "register" && (
              <>
                <label className="auth-field">
                  {t("confirmPasswordLabel")}
                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t("confirmPasswordPh")}
                    autoComplete="new-password"
                    required
                    minLength={6}
                  />
                </label>
                <p className="auth-hint">{t("passwordHint")}</p>
              </>
            )}
            {mode === "login" && (
              <p className="auth-row">
                <button type="button" className="link-button" onClick={() => switchMode("forgot")}>
                  {t("forgotLink")}
                </button>
              </p>
            )}
          </>
        )}

        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}

        <button className="btn btn-big" type="submit" disabled={loading}>
          {loading ? (
            <>
              <span className="btn-spinner" aria-hidden="true" /> {t("processing")}
            </>
          ) : mode === "login" ? (
            t("loginTab")
          ) : mode === "register" ? (
            t("createAccount")
          ) : (
            t("sendResetLink")
          )}
        </button>
      </form>

      {mode === "forgot" && (
        <p className="auth-switch">
          <button type="button" className="link-button" onClick={() => switchMode("login")}>
            ← {t("backToLogin")}
          </button>
        </p>
      )}
      {mode !== "forgot" && (
        <p className="auth-switch">
          {mode === "login" ? (
            <>
              {t("noAccount")}{" "}
              <Link href="/dang-ky" onClick={() => switchMode("register")}>
                {t("registerFree")}
              </Link>
            </>
          ) : (
            <>
              {t("haveAccount")}{" "}
              <Link href="/dang-nhap" onClick={() => switchMode("login")}>
                {t("loginTab")}
              </Link>
            </>
          )}
        </p>
      )}
    </div>
  );
}
