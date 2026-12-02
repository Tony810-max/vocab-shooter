// Form đăng nhập / đăng ký (email + mật khẩu) qua Supabase Auth.
// Dùng chung cho trang /dang-nhap và /dang-ky (chỉ khác mode ban đầu).
// Lỗi Supabase được dịch sang tiếng Việt thân thiện; sau khi đăng ký,
// nếu Supabase trả về session luôn (đã tắt xác nhận email) thì đăng nhập
// thẳng, còn không thì nhắc người dùng kiểm tra email xác nhận.
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

/** Dịch lỗi Supabase sang tiếng Việt dễ hiểu. */
function translateError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Email hoặc mật khẩu chưa đúng.";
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

export default function AuthForm({
  initialMode,
  next,
}: {
  initialMode: "login" | "register";
  next?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [checkEmail, setCheckEmail] = useState(false);

  const redirectTo = next && next.startsWith("/") ? next : "/";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setCheckEmail(false);
    if (!isSupabaseConfigured()) {
      setError(
        "Chưa cấu hình Supabase: thiếu NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY.",
      );
      return;
    }
    if (password.length < 6) {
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
      } else {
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
          setCheckEmail(true);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  if (checkEmail) {
    return (
      <div className="auth-card">
        <h2>📬 Kiểm tra email của bạn</h2>
        <p>
          Mình đã gửi email xác nhận tới <b>{email}</b>. Bấm vào link trong email để kích hoạt tài
          khoản rồi đăng nhập.
        </p>
        <p>Chưa thấy email? Kiểm tra cả mục Spam / Quảng cáo nhé.</p>
        <Link className="btn" href="/dang-nhap">
          Đi tới trang đăng nhập
        </Link>
      </div>
    );
  }

  return (
    <form className="auth-card" onSubmit={onSubmit}>
      <h2>{mode === "login" ? "🔐 Đăng nhập" : "📝 Đăng ký"}</h2>
      <p className="auth-sub">
        {mode === "login"
          ? "Đăng nhập để lưu tiến trình chơi, điểm cao và từ đã học."
          : "Tạo tài khoản miễn phí để lưu tiến trình chơi trên mọi thiết bị."}
      </p>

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

      <label className="auth-field">
        Mật khẩu (ít nhất 6 ký tự)
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          required
          minLength={6}
        />
      </label>

      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}

      <button className="btn btn-big" type="submit" disabled={loading}>
        {loading ? "Đang xử lý…" : mode === "login" ? "Đăng nhập" : "Đăng ký"}
      </button>

      <p className="auth-switch">
        {mode === "login" ? (
          <>
            Chưa có tài khoản? <Link href="/dang-ky">Đăng ký ngay</Link>
          </>
        ) : (
          <>
            Đã có tài khoản? <Link href="/dang-nhap">Đăng nhập</Link>
          </>
        )}
      </p>
      <p className="auth-switch">
        <button
          type="button"
          className="link-button"
          onClick={() => {
            setMode(mode === "login" ? "register" : "login");
            setError("");
          }}
        >
          {mode === "login" ? "Hoặc đăng ký tài khoản mới tại đây" : "Hoặc đăng nhập tại đây"}
        </button>
      </p>
    </form>
  );
}
