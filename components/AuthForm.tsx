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
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type Mode = "login" | "register" | "forgot";

/** Dịch lỗi Supabase sang tiếng Việt dễ hiểu. */
function translateError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Email hoặc mật khẩu chưa đúng.";
  if (m.includes("email not confirmed"))
    return "Email này chưa được xác nhận. Hãy kiểm tra hộp thư và bấm link xác nhận.";
  if (m.includes("user already registered") || m.includes("already registered"))
    return "Email này đã có tài khoản. Hãy đăng nhập.";
  if (m.includes("password should be at least 6")) return "Mật khẩu phải có ít nhất 6 ký tự.";
  if (m.includes("invalid format") && m.includes("email")) return "Email chưa đúng định dạng.";
  if (m.includes("email rate limit") || m.includes("rate limit"))
    return "Bạn thử quá nhiều lần. Hãy chờ vài phút rồi thử lại.";
  if (m.includes("email link is invalid") || m.includes("expired"))
    return "Link xác nhận đã hết hạn hoặc không hợp lệ. Hãy đăng ký lại.";
  if (m.includes("fetch") || m.includes("network") || m.includes("failed to fetch"))
    return "Không kết nối được tới máy chủ đăng nhập. Kiểm tra mạng rồi thử lại.";
  return message.length > 0 && message.length <= 200 ? message : "Đã có lỗi xảy ra. Hãy thử lại.";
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
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
  }

  async function resendEmail() {
    if (!isSupabaseConfigured()) return;
    setLoading(true);
    try {
      const supabase = createClient();
      if (sentEmail === "signup") {
        await supabase.auth.resend({ type: "signup", email: email.trim() });
      } else {
        await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo: `${window.location.origin}/auth/callback?next=/ho-so`,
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
      setError(
        "Chưa cấu hình Supabase: thiếu NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      );
      return;
    }
    if (mode !== "forgot" && password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự.");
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
          setError(translateError(signInError.message));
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
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`,
          },
        });
        if (signUpError) {
          setError(translateError(signUpError.message));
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
          redirectTo: `${window.location.origin}/auth/callback?next=/ho-so`,
        });
        if (resetError) {
          setError(translateError(resetError.message));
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
        <div className="auth-check" aria-hidden="true">
          ✓
        </div>
        <h2>Kiểm tra email của bạn</h2>
        <p className="auth-sub">
          {sentEmail === "signup" ? (
            <>
              Mình đã gửi email xác nhận tới <b>{email}</b>. Bấm vào link trong email để kích hoạt
              tài khoản rồi đăng nhập.
            </>
          ) : (
            <>
              Mình đã gửi link đặt lại mật khẩu tới <b>{email}</b>. Bấm vào link trong email, bạn sẽ
              được đăng nhập và có thể đổi mật khẩu mới ở trang Hồ sơ.
            </>
          )}
        </p>
        <p className="auth-sub">Chưa thấy email? Kiểm tra cả mục Spam / Quảng cáo nhé.</p>
        {resent && (
          <p className="auth-success-note" role="status">
            Đã gửi lại email rồi nhé.
          </p>
        )}
        <button className="btn btn-big" type="button" onClick={resendEmail} disabled={loading}>
          {loading ? "Đang gửi…" : "Gửi lại email"}
        </button>
        <p className="auth-switch">
          <button type="button" className="link-button" onClick={() => switchMode("login")}>
            Quay lại đăng nhập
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
            Đăng nhập
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            className={mode === "register" ? "auth-tab-active" : ""}
            onClick={() => switchMode("register")}
          >
            Đăng ký
          </button>
        </div>
      ) : (
        <h2>Quên mật khẩu</h2>
      )}

      <p className="auth-sub">
        {mode === "login" && "Đăng nhập để lưu tiến trình chơi, điểm cao và từ đã học."}
        {mode === "register" && "Tạo tài khoản miễn phí để lưu tiến trình chơi trên mọi thiết bị."}
        {mode === "forgot" && "Nhập email đăng ký, mình sẽ gửi cho bạn link để đặt lại mật khẩu."}
      </p>

      <form onSubmit={onSubmit} noValidate>
        {mode === "register" && (
          <label className="auth-field">
            Tên hiển thị (không bắt buộc)
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="VD: Quang Vũ"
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
              Mật khẩu
              <span className="auth-pass-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Ít nhất 6 ký tự"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  className="auth-pass-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  title={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                >
                  <EyeIcon off={!showPassword} />
                </button>
              </span>
            </label>
            {mode === "register" && (
              <p className="auth-hint">Mật khẩu ít nhất 6 ký tự. Nên dùng cả chữ và số.</p>
            )}
            {mode === "login" && (
              <p className="auth-row">
                <button type="button" className="link-button" onClick={() => switchMode("forgot")}>
                  Quên mật khẩu?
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
              <span className="btn-spinner" aria-hidden="true" /> Đang xử lý…
            </>
          ) : mode === "login" ? (
            "Đăng nhập"
          ) : mode === "register" ? (
            "Tạo tài khoản"
          ) : (
            "Gửi link đặt lại mật khẩu"
          )}
        </button>
      </form>

      {mode === "forgot" && (
        <p className="auth-switch">
          <button type="button" className="link-button" onClick={() => switchMode("login")}>
            ← Quay lại đăng nhập
          </button>
        </p>
      )}
      {mode !== "forgot" && (
        <p className="auth-switch">
          {mode === "login" ? (
            <>
              Chưa có tài khoản?{" "}
              <Link href="/dang-ky" onClick={() => switchMode("register")}>
                Đăng ký miễn phí
              </Link>
            </>
          ) : (
            <>
              Đã có tài khoản?{" "}
              <Link href="/dang-nhap" onClick={() => switchMode("login")}>
                Đăng nhập
              </Link>
            </>
          )}
        </p>
      )}
    </div>
  );
}
