// Form đổi mật khẩu trên trang Hồ sơ (người dùng đã đăng nhập).
// Cũng là đích đến của flow "Quên mật khẩu": link trong email đưa về
// /auth/callback?next=/ho-so, sau khi đổi code lấy session thì user đã
// đăng nhập và đổi mật khẩu mới tại đây.
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ChangePasswordForm() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setDone(false);
    if (password.length < 6) {
      setError("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }
    if (password !== confirm) {
      setError("Hai mật khẩu nhập chưa khớp nhau.");
      return;
    }
    setLoading(true);
    try {
      const { error: updateError } = await createClient().auth.updateUser({ password });
      if (updateError) {
        setError(
          updateError.message.includes("same as the old")
            ? "Mật khẩu mới trùng với mật khẩu cũ."
            : "Không đổi được mật khẩu. Hãy thử đăng xuất rồi đăng nhập lại.",
        );
        return;
      }
      setDone(true);
      setPassword("");
      setConfirm("");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-card" style={{ maxWidth: 480 }}>
      <h2>Đổi mật khẩu</h2>
      <form onSubmit={onSubmit} noValidate>
        <label className="auth-field">
          Mật khẩu mới
          <span className="auth-pass-wrap">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ít nhất 6 ký tự"
              autoComplete="new-password"
              required
              minLength={6}
            />
            <button
              type="button"
              className="auth-pass-toggle"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
            >
              {showPassword ? "Ẩn" : "Hiện"}
            </button>
          </span>
        </label>
        <label className="auth-field">
          Nhập lại mật khẩu mới
          <input
            type={showPassword ? "text" : "password"}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Nhập lại mật khẩu mới"
            autoComplete="new-password"
            required
            minLength={6}
          />
        </label>
        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}
        {done && (
          <p className="auth-success-note" role="status">
            Đã đổi mật khẩu thành công.
          </p>
        )}
        <button className="btn btn-big" type="submit" disabled={loading}>
          {loading ? "Đang lưu…" : "Đổi mật khẩu"}
        </button>
      </form>
    </div>
  );
}
